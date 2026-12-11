import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {chromium} from 'playwright';

// Start API and Vite first; real booking data is used except explicit edge simulations.
const base = process.env.APP_URL || 'http://localhost:5190';
const evidence = new URL('../../evidence/', import.meta.url);
await mkdir(evidence, {recursive: true});
const browser = await chromium.launch();
const context = await browser.newContext({viewport: {width: 1365, height: 900}});
const page = await context.newPage();
const api = context.request;
const checks = [];
const pageErrors = [];
const prefix = `EX10-${Date.now()}`;
let original = [];
let capturedError;
let bookingReads = 0;
const save = (file, data) => writeFile(new URL(file, evidence), JSON.stringify(data, null, 2));
const shot = async (file) => {
  await page.screenshot({path: fileURLToPath(new URL(file, evidence)), fullPage: true});
  return file;
};
const record = (name, actions, images = [], detail = {}) => checks.push({name, pass: true, actions, evidence: images, ...detail});
const nav = (name) => page.getByRole('navigation').getByRole('button', {name, exact: true});
const search = () => page.getByRole('searchbox', {name: 'Tìm theo nội dung', exact: true});
const titles = () => page.locator('.booking-title').allTextContents();
const noMatch = () => page.getByText('Không tìm thấy lịch phù hợp', {exact: true});
const allBookings = async () => {
  const response = await api.get(`${base}/api/bookings`);
  assert.equal(response.status(), 200);
  return response.json();
};
page.on('pageerror', (error) => pageErrors.push(error.message));
page.on('request', (request) => {
  if (request.method() === 'GET' && new URL(request.url()).pathname === '/api/bookings') bookingReads++;
});
try {
  original = await allBookings();
  const mine = original.filter((booking) => booking.owner === 'Nam');
  await save('api-before.json', original);
  await page.goto(base);
  await nav('Lịch của tôi').click();
  await search().waitFor();
  assert.deepEqual(await titles(), mine.map((booking) => booking.title));
  const initialImage = await shot('02-search-all.png');
  record('A1 Initial list', 'Mở Lịch của tôi, ô tìm trống; đối chiếu thẻ với GET bookings của Nam.', [initialImage], {realApi: true});

  const initialReadCount = bookingReads;
  await search().pressSequentially('D');
  assert.deepEqual(await titles(), mine.filter((booking) => booking.title.toLowerCase().includes('d')).map((booking) => booking.title));
  await search().pressSequentially('EMO');
  assert.deepEqual(await titles(), ['Demo cho khách']);
  const upperImage = await shot('03-search-DEMO.png');
  record('A2 Live filter', 'Gõ D rồi EMO, chưa Enter hoặc bấm tìm; danh sách lọc ngay.', [upperImage]);
  await search().fill('demo');
  assert.deepEqual(await titles(), ['Demo cho khách']);
  const lowerImage = await shot('04-search-demo.png');
  record('A3 Case insensitive', 'Đổi DEMO thành demo; cả hai đều tìm thấy Demo cho khách.', [upperImage, lowerImage]);
  await search().fill('hỌP');
  assert.deepEqual(await titles(), ['Họp nhóm tuần']);
  const vietnameseImage = await shot('05-search-hOP.png');
  record('A4 Vietnamese case', 'Gõ hỌP, tìm đúng Họp nhóm tuần, giữ dấu tiếng Việt.', [vietnameseImage]);
  await search().fill('  DEMO  ');
  assert.deepEqual(await titles(), ['Demo cho khách']);
  record('A5 Outer spaces', 'Gõ từ khóa có khoảng trắng hai đầu, vẫn tìm DEMO.', []);
  await search().fill(`${prefix}-nothing`);
  await noMatch().waitFor();
  assert.equal(await page.locator('.booking-card').count(), 0);
  assert.equal(await page.getByText('Bạn chưa có lịch đặt phòng nào.', {exact: true}).count(), 0);
  const noMatchImage = await shot('06-no-match.png');
  record('A6 Linh exact message', 'Gõ từ khóa không khớp; xác nhận đúng chuỗi Không tìm thấy lịch phù hợp.', [noMatchImage]);
  await search().fill('');
  assert.deepEqual(await titles(), mine.map((booking) => booking.title));
  record('A7 Clear filter', 'Xóa từ khóa, danh sách và thứ tự ban đầu được khôi phục.', [initialImage]);
  for (const term of ['Phòng Sen', 'Nam']) {
    await search().fill(term);
    await noMatch().waitFor();
    assert.equal(await page.locator('.booking-card').count(), 0);
  }
  assert.equal(bookingReads, initialReadCount);
  record('A8 Title only and no request per key', 'Tìm tên phòng Phòng Sen và người Nam không ra vì không nằm trong nội dung; kiểm không gọi API lại khi gõ.', [noMatchImage], {readsBeforeTyping: initialReadCount, readsAfterTyping: bookingReads});

  // Real fixtures: one active Nam booking, one Hà booking, one cancelled Nam booking.
  let offset = 0;
  let testDate;
  do { testDate = new Date(Date.UTC(2030, 0, 2 + offset++)).toISOString().slice(0, 10); }
  while (original.some((booking) => booking.date === testDate));
  const fixtures = [
    {roomId: 1, owner: 'Nam', title: `${prefix}-Review Search`, date: testDate, startTime: '10:00', endTime: '11:00'},
    {roomId: 2, owner: 'Hà', title: `${prefix}-Review Search Ha`, date: testDate, startTime: '10:00', endTime: '11:00'},
    {roomId: 1, owner: 'Nam', title: `${prefix}-Review Search cancelled`, date: testDate, startTime: '12:00', endTime: '13:00'},
  ];
  for (const fixture of fixtures) assert.equal((await api.post(`${base}/api/bookings`, {data: fixture})).status(), 201);
  const beforeCancel = await allBookings();
  const cancelled = beforeCancel.find((booking) => booking.title === fixtures[2].title);
  assert.equal((await api.patch(`${base}/api/bookings/${cancelled.id}/cancel`)).status(), 200);
  await save('api-test-fixtures.json', {fixtures, cancelled, active: await allBookings()});
  await nav('Phòng họp').click();
  await nav('Lịch của tôi').click();
  await search().waitFor();
  await search().fill('ReVIEW sEARCH');
  assert.deepEqual(await titles(), [fixtures[0].title]);
  record('A9 Owner and cancelled isolation', 'Tạo lịch Nam/Hà có cùng từ khóa và hủy một lịch Nam; mở lại, tìm ReVIEW sEARCH chỉ thấy lịch Nam còn hiệu lực.', [await shot('07-fixture-filter.png')], {realApi: true});
  let card = page.locator('.booking-card').filter({has: page.getByRole('heading', {name: fixtures[0].title, exact: true})});
  await card.getByRole('button', {name: 'Đổi giờ', exact: true}).click();
  await card.getByLabel('Từ', {exact: true}).fill('10:30');
  await card.getByLabel('Đến', {exact: true}).fill('11:30');
  const reschedulePromise = page.waitForResponse((response) => response.url().endsWith('/reschedule') && response.request().method() === 'PATCH');
  await card.getByRole('button', {name: 'Lưu giờ', exact: true}).click();
  const rescheduleResponse = await reschedulePromise;
  assert.equal(rescheduleResponse.status(), 200);
  const rescheduled = (await rescheduleResponse.json()).booking;
  await card.getByText(/10:30–11:30/).waitFor();
  assert.equal(await search().inputValue(), 'ReVIEW sEARCH');
  record('A10 Reschedule filtered booking', 'Trong kết quả lọc, đổi lịch thử sang 10:30–11:30; API 200 và từ khóa vẫn giữ nguyên.', [await shot('08-filtered-reschedule.png')], {rescheduled, realApi: true});
  await card.getByRole('button', {name: 'Hủy lịch', exact: true}).click();
  await card.getByRole('button', {name: 'Giữ lại', exact: true}).click();
  assert.ok(await card.isVisible());
  await card.getByRole('button', {name: 'Hủy lịch', exact: true}).click();
  const cancelPromise = page.waitForResponse((response) => response.url().endsWith('/cancel') && response.request().method() === 'PATCH');
  await card.getByRole('button', {name: 'Chắc chắn hủy', exact: true}).click();
  assert.equal((await cancelPromise).status(), 200);
  await noMatch().waitFor();
  assert.ok(!(await allBookings()).some((booking) => booking.id === rescheduled.id));
  record('A11 Cancel filtered booking', 'Thử Giữ lại rồi xác nhận hủy kết quả lọc; API 200, thẻ mất và hiện thông báo không khớp.', [await shot('09-filtered-cancel.png')], {realApi: true});

  await nav('Phòng họp').click();
  await page.locator('.room-card').first().waitFor();
  assert.equal(await page.locator('input[type="date"]').count(), 0);
  assert.equal(await page.locator('.room-card').getByText(/\d+ lịch/).count(), 0);
  const roomsImage = await shot('10-B-not-implemented.png');
  await page.locator('.room-card').first().getByRole('button', {name: 'Đặt phòng này', exact: true}).click();
  await page.getByRole('heading', {name: 'Đặt phòng họp', exact: true}).waitFor();
  await page.locator('form select option').last().waitFor({state: 'attached'});
  assert.equal(await page.locator('form select').inputValue(), '1');
  assert.equal(await page.getByRole('heading', {name: 'Đặt phòng mới', exact: true}).count(), 0);
  record('Scope B and C untouched', 'Mở Phòng họp: chưa có bộ chọn ngày/số lịch; bấm đặt phòng Sen: heading vẫn Đặt phòng họp và đúng ID phòng.', [roomsImage, await shot('11-C-not-implemented.png')]);

  // Simulations only for no-data, errors and loading. Main searches used real API.
  const mineEndpoint = /\/api\/bookings\?owner=Nam$/;
  await page.route(mineEndpoint, (route) => route.fulfill({status: 200, contentType: 'application/json', body: '[]'}));
  await nav('Lịch của tôi').click();
  await page.getByText('Bạn chưa có lịch đặt phòng nào.', {exact: true}).waitFor();
  assert.equal(await noMatch().count(), 0);
  const emptyImage = await shot('12-no-bookings.png');
  await search().fill('demo');
  await noMatch().waitFor();
  record('Empty and search states', 'Mô phỏng GET Nam=[]: ô trống hiện chưa có lịch; khi gõ demo, hiện đúng không tìm thấy lịch phù hợp.', [emptyImage], {simulated: true});
  await page.unroute(mineEndpoint);
  await page.route(mineEndpoint, (route) => route.fulfill({status: 503, contentType: 'application/json', body: '{}'}));
  await nav('Phòng họp').click();
  await nav('Lịch của tôi').click();
  await page.getByRole('alert').waitFor();
  assert.equal(await noMatch().count(), 0);
  assert.equal(await page.getByText('Bạn chưa có lịch đặt phòng nào.', {exact: true}).count(), 0);
  record('Load error distinct', 'Mô phỏng GET Nam=503; lỗi tải không bị trình bày thành không có lịch hoặc tìm không ra.', [await shot('13-api-error.png')], {simulated: true});
  await page.unroute(mineEndpoint);
  let release;
  const held = new Promise((resolve) => { release = resolve; });
  await page.route(mineEndpoint, async (route) => { await held; await route.continue(); });
  await nav('Phòng họp').click();
  await nav('Lịch của tôi').click();
  await page.getByText('Đang tải lịch đặt phòng...', {exact: true}).waitFor();
  assert.equal(await noMatch().count(), 0);
  const loadingImage = await shot('14-loading.png');
  release();
  await search().waitFor();
  await page.unroute(mineEndpoint);
  record('Loading retained', 'Giữ chậm GET thật để thấy trạng thái đang tải, sau đó cho phản hồi qua.', [loadingImage], {simulatedDelay: true});
  await page.setViewportSize({width: 390, height: 844});
  await search().fill('demo');
  assert.deepEqual(await titles(), ['Demo cho khách']);
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
  assert.deepEqual(pageErrors, []);
  record('Mobile and browser errors', 'Ở 390px tìm demo; không tràn ngang, không có lỗi JavaScript không được xử lý.', [await shot('15-mobile-search.png')], {pageErrors});
  await save('verification-results.json', {timestamp: new Date().toISOString(), activeTask: 'A', checks, pageErrors});
  console.log(`PASS: ${checks.length} checks for task A; B/C remain unimplemented.`);
} catch (error) {
  capturedError = error;
  await save('verification-failure.json', {error: error.stack, checks, pageErrors});
  await shot('failure.png').catch(() => {});
} finally {
  await page.unrouteAll({behavior: 'ignoreErrors'}).catch(() => {});
  const cleanupErrors = [];
  try {
    const active = await allBookings();
    for (const booking of active.filter((item) => item.title.startsWith(prefix))) {
      const response = await api.patch(`${base}/api/bookings/${booking.id}/cancel`);
      if (response.status() !== 200) cleanupErrors.push({id: booking.id, status: response.status()});
    }
    const remaining = await allBookings();
    assert.deepEqual(remaining, original);
    await save('api-after-cleanup.json', remaining);
  } catch (error) { cleanupErrors.push({error: error.message}); }
  await save('cleanup-results.json', {prefix, errors: cleanupErrors, seedBookingsUntouched: cleanupErrors.length === 0});
  await browser.close();
  if (capturedError) throw capturedError;
  assert.deepEqual(cleanupErrors, []);
}
