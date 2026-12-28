"""End-to-end checks. Run against a THROWAWAY database: it creates and deletes records.
Usage: BASE=http://localhost:5055 ADMIN_EMAIL=.. ADMIN_PASSWORD=.. python3 tests/e2e.py"""
import io, os, sys, json, datetime
from playwright.sync_api import sync_playwright

BASE = os.environ.get('BASE', 'http://localhost:5055')
EMAIL, PW = os.environ['ADMIN_EMAIL'], os.environ['ADMIN_PASSWORD']
SHOTS = os.environ.get('SHOTS', '/tmp/shots'); os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(name, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name + ('' if ok else f'  {extra}'))
    if not ok: fails.append(name)

PAGES = ['/', '/about', '/courses', *[f'/courses/class-{n}' for n in range(5, 11)], '/results', '/faculty', '/gallery',
         '/book-demo', '/contact', '/faqs', '/privacy-policy', '/terms']

with sync_playwright() as p:
    b = p.chromium.launch()
    links = set()
    for label, vp in [('desktop', (1366, 850)), ('tablet', (768, 1024)), ('mobile', (360, 780))]:
        pg = b.new_page(viewport={'width': vp[0], 'height': vp[1]})
        errors = []
        pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' and 'google' not in m.text.lower() and 'ERR_' not in m.text else None)
        pg.on('pageerror', lambda e: errors.append(str(e)))
        pg.route('**/maps.google.com/**', lambda r: r.fulfill(body=''))
        for path in PAGES:
            errors.clear()
            r = pg.goto(BASE + path); pg.wait_for_load_state('networkidle')
            over = pg.evaluate('document.documentElement.scrollWidth - innerWidth')
            pg.evaluate("document.querySelectorAll('img').forEach(i=>i.loading='eager')"); pg.wait_for_load_state('networkidle')
            broken = pg.evaluate("[...document.images].filter(i=>i.complete && !i.naturalWidth).map(i=>i.src)")
            ok = r.status == 200 and pg.locator('h1').count() == 1 and over <= 0 and not broken and not errors
            check(f'{label} {path}', ok, f'{r.status} overflow={over} broken={broken} errors={errors}')
            links |= set(pg.eval_on_selector_all('a[href^="/"]', 'a=>a.map(x=>x.getAttribute("href"))'))
            if path in ('/', '/book-demo', '/faculty', '/courses') and label != 'tablet':
                pg.screenshot(path=f"{SHOTS}/{label}{path.replace('/','_')}.png", full_page=True)
        if label == 'mobile':
            pg.goto(BASE); pg.get_by_label('Open menu').click()
            pg.get_by_role('navigation', name='Mobile').get_by_role('link', name='Faculty').click()
            pg.wait_for_url('**/faculty'); pg.wait_for_timeout(300)
            check('mobile menu navigates', pg.get_by_role('navigation', name='Mobile').count() == 0)
        pg.close()

    pg = b.new_page(viewport={'width': 1280, 'height': 850})
    for href in sorted(links):
        s = pg.request.get(BASE + href.split('#')[0]).status
        if s != 200: check('link ' + href, False, s)
    check(f'{len(links)} internal links resolve', True)
    check('unknown page is 404', pg.request.get(BASE + '/nope').status == 404)
    check('unknown api is 404', pg.request.get(BASE + '/api/nope').status == 404)
    check('sitemap', 'class-10' in pg.request.get(BASE + '/sitemap.xml').text())
    check('robots', 'Sitemap:' in pg.request.get(BASE + '/robots.txt').text())
    check('server-rendered meta', 'og:title' in pg.request.get(BASE + '/courses/class-9').text())
    check('admin API protected', pg.request.get(BASE + '/api/admin/enquiries').status == 401)
    check('drafts not public', pg.request.get(BASE + '/api/results').json() == [])

    # forms
    pg.goto(BASE + '/book-demo'); pg.get_by_role('button', name='Request Demo Class').click()
    check('empty form shows errors', pg.get_by_text('is required').count() >= 6)
    pg.get_by_label('Student name').fill('Test Student'); pg.get_by_label('Parent/Guardian name').fill('Test Parent')
    pg.get_by_label('Mobile number').fill('12345'); pg.get_by_label('Current standard').select_option('8')
    pg.get_by_label('Preferred medium').select_option('Marathi'); pg.get_by_label('Preferred subject').select_option('Science')
    pg.get_by_label('Preferred demo date').fill((datetime.date.today() + datetime.timedelta(days=3)).isoformat())
    pg.get_by_role('button', name='Request Demo Class').click()
    check('bad mobile rejected', pg.get_by_text('valid 10-digit').count() == 1)
    pg.get_by_label('Mobile number').fill('+91 98765 43210'); pg.get_by_role('button', name='Request Demo Class').click()
    pg.get_by_text('reference number').wait_for(timeout=5000)
    check('demo submitted', pg.get_by_role('link', name='Continue on WhatsApp').count() == 1)
    body = dict(studentName='Test Student', parentName='Test Parent', mobile='9876543210', standard=8, medium='Marathi', subject='Science',
                demoDate=(datetime.date.today() + datetime.timedelta(days=3)).isoformat())
    check('duplicate rejected', pg.request.post(BASE + '/api/enquiries/demo', data=body).status == 409)
    check('past date rejected', pg.request.post(BASE + '/api/enquiries/demo', data={**body, 'demoDate': '2020-01-01'}).status == 400)
    check('honeypot rejected', pg.request.post(BASE + '/api/enquiries/demo', data={**body, 'website': 'x'}).status == 400)
    pg.goto(BASE + '/contact'); pg.get_by_label('Your name').fill('Test Person'); pg.get_by_label('Mobile number').fill('9123456780')
    pg.get_by_label('Message').fill('Please call me'); pg.get_by_role('button', name='Send Enquiry').click()
    pg.get_by_text('reference number').wait_for(timeout=5000); check('contact submitted', True)
    codes = [pg.request.post(BASE + '/api/enquiries/contact', data={}).status for _ in range(6)]
    check('rate limit', 429 in codes, codes)

    # admin
    pg.on('dialog', lambda d: d.accept())
    pg.goto(BASE + '/admin')
    pg.get_by_label('Email').fill(EMAIL); pg.get_by_label('Password').fill('wrong-password'); pg.get_by_role('button', name='Sign in').click()
    pg.get_by_text('Incorrect email').wait_for(); check('wrong password rejected', True)
    pg.get_by_label('Password').fill(PW); pg.get_by_role('button', name='Sign in').click()
    pg.get_by_text('Recent enquiries').wait_for(); check('login', True)
    pg.screenshot(path=f'{SHOTS}/admin.png', full_page=True)
    api = lambda m, u, d=None: pg.request.fetch(BASE + '/api/admin' + u, method=m, data=d, headers={'X-Requested-With': 'scc'})
    check('CSRF header required', pg.request.post(BASE + '/api/admin/logout').status == 403)

    pg.goto(BASE + '/admin/enquiries'); pg.get_by_role('button', name='Test Student').click()
    pg.get_by_label('Status').last.select_option('Demo Scheduled'); pg.wait_for_timeout(600)
    pg.get_by_placeholder('Add a note').fill('Called parent'); pg.get_by_role('button', name='Add note').click(); pg.get_by_text('Called parent').wait_for()
    item = api('GET', '/enquiries?search=98765&standard=8&status=Demo+Scheduled').json()
    check('status, note, search and filters', item['total'] == 1 and item['items'][0]['notes'][0]['text'] == 'Called parent', item)
    today = datetime.datetime.now(datetime.timezone(datetime.timedelta(hours=5, minutes=30))).date().isoformat()
    check('date filter', api('GET', f'/enquiries?from={today}&to={today}').json()['total'] == 2)

    # image upload + gallery CRUD through the UI
    from PIL import Image
    buf = io.BytesIO(); Image.new('RGB', (800, 600), '#285B38').save(buf, 'JPEG')
    pg.goto(BASE + '/admin/gallery'); pg.get_by_role('button', name='Add photograph').click()
    pg.get_by_label('Image', exact=True).set_input_files(files=[{'name': 'a.jpg', 'mimeType': 'image/jpeg', 'buffer': buf.getvalue()}])
    pg.get_by_alt_text('Current').wait_for()
    pg.get_by_label('Description').fill('Test photo'); pg.get_by_label('Category').select_option('Events')
    pg.get_by_role('button', name='Save').click(); pg.get_by_text('Test photo').wait_for()
    url = api('GET', '/gallery').json()[0]['image']['url']
    check('gallery upload', pg.request.get(BASE + url).status == 200)
    pg.goto(BASE + '/gallery'); pg.get_by_role('button', name='Test photo').click(); check('lightbox opens', pg.get_by_role('dialog').is_visible()); pg.keyboard.press('Escape')
    pg.goto(BASE + '/admin/gallery'); pg.get_by_role('button', name='Delete').click(); pg.get_by_text('Nothing here yet').wait_for()
    check('delete removes file', pg.request.get(BASE + url).status == 404)
    bad = pg.request.post(BASE + '/api/admin/upload', headers={'X-Requested-With': 'scc'}, multipart={'image': {'name': 'x.jpg', 'mimeType': 'image/jpeg', 'buffer': b'<svg/>'}})
    check('non-image rejected', bad.status == 400, bad.status)

    # course, faculty, testimonial CRUD
    base = dict(title='Test Course', slug='test-course', standard=5, programme='foundation', summary='s', description='d', subjects=['English'], mediums=['Marathi'], fees='', batchTimings='', duration='', visible=True, order=9)
    for name, data, key in [('courses', base, 'title'), ('faculty', dict(name='Test T', qualification='', specialization='', experience='', photo={'url': '', 'publicId': ''}, order=9, visible=True), 'name'),
                            ('testimonials', dict(name='Test R', review='r', standard=5, photo={'url': '', 'publicId': ''}, approved=True, published=True), 'name')]:
        c = api('POST', f'/{name}', data); i = c.json().get('_id')
        u = api('PUT', f'/{name}/{i}', {**data, key: 'Changed'})
        d = api('DELETE', f'/{name}/{i}')
        check(f'{name} create/update/delete', (c.status, u.status, d.status) == (201, 200, 200) and u.json()[key] == 'Changed', (c.text(), u.text()))

    # results publishing
    ids = [r['_id'] for r in api('GET', '/results').json()]
    check('37+3 results seeded', len(ids) == 40, len(ids))
    check('publish needs consent', api('POST', '/results-bulk', dict(action='publish', ids=ids, year='TEST', consent=False)).status == 400)
    api('POST', '/results-bulk', dict(action='publish', ids=ids, year='TEST', consent=True))
    check('published results public', len(pg.request.get(BASE + '/api/results').json()) == 40)
    pg.goto(BASE + '/results'); pg.wait_for_load_state('networkidle'); pg.screenshot(path=f'{SHOTS}/results.png')
    pg.goto(BASE); pg.wait_for_load_state('networkidle'); pg.screenshot(path=f'{SHOTS}/home_top.png')
    pg.set_viewport_size({'width': 360, 'height': 780}); pg.goto(BASE + '/results'); pg.wait_for_load_state('networkidle')
    check('mobile results no overflow', pg.evaluate('document.documentElement.scrollWidth - innerWidth') <= 0)
    api('POST', '/results-bulk', dict(action='unpublish', ids=ids))

    pg.set_viewport_size({'width': 1280, 'height': 850})
    pg.goto(BASE + '/admin/settings'); pg.get_by_label('Business hours').fill('Test hours'); pg.get_by_role('button', name='Save settings').click()
    pg.get_by_text('Saved.').wait_for(); check('settings save', pg.request.get(BASE + '/api/settings').json()['hours'] == 'Test hours')
    pg.goto(BASE + '/admin'); pg.get_by_role('button', name='Log out').click(); pg.get_by_text('Admin sign in').wait_for()
    check('logout', pg.request.get(BASE + '/api/admin/me').status == 401)
    b.close()
print(f'\n{len(fails)} failure(s)', fails); sys.exit(bool(fails))
