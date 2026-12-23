<!-- logo -->
<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/about/logo-dark.svg">
    <img src="docs/about/logo.svg" height="84" alt="NetMap">
  </picture>
</p>
<!-- /logo -->

# NetMap

NetMap is an IT asset inventory that runs in the browser. It records devices, the software installed on them, the accounts found on them and the networks they sit in, and it turns the record into ready reports on what needs attention.

There is no server. The inventory is a database in your own browser and nothing is sent anywhere.

[Open NetMap](https://siteq8.github.io/NetMap/) and choose the demo account to look around, or create an account to keep an inventory of your own.

<a href="https://siteq8.github.io/NetMap/"><img src="docs/about/shot-en.webp" width="820" alt="The overview of the demo inventory: how many devices answer, what runs on them and which departments hold them"></a>

## What it holds

| Part | What is recorded |
|---|---|
| Devices | Workstations, servers, hypervisors, network devices and firewalls: maker, model, serial number, asset tag, hardware, system, addresses, department, place, owner, purchase, warranty and cost |
| Software | Every application, its versions and the devices it is on |
| Accounts | Local and domain accounts on the devices, which of them have administrator rights, and the last sign-in |
| Networks | Name, range, VLAN and the number of devices in each |
| Credentials | The accounts a real scan would need, by name and kind |
| Reports | Offline devices, devices not seen for two weeks, systems at the end of support, warranties that are over or end within 90 days, workstations with no owner, missing serial numbers, small disks |
| Audit log | Every change, what it replaced, when it was made and by which account |

You can add, change and delete devices, and record the software and the accounts on each. You can sort and filter the list, open one device to see all that is known about it, and save the devices, the software or any report as CSV.

## What it does not do

- **It does not scan a network.** A web page cannot. The Discovery page is a rehearsal: it shows the steps of a real scan, sends nothing, and adds up to three made-up workstations to the inventory, so do not run it in an inventory you rely on.
- **It does not protect a secret.** A secret typed under Credentials is scrambled and not encrypted. Do not enter one that is in use.
- **The sign-in is not a lock.** It keeps inventories apart in one browser, with salted SHA-256 for the passwords. Anyone who can open the browser profile can read the database.
- The inventory stays in one browser on one machine. Clearing the site data deletes it, so save it as CSV from time to time.

Record only systems you own or have written permission to test.

## Demo data

The demo account holds 87 devices drawn at random from fixed lists, with their software, accounts, networks and scans. They are samples that only show how the tool works, and every person, organization and domain in them is fictional. The demo starts afresh each time it is opened. An account you create holds only what you add.

## Run it yourself

It is plain HTML, CSS and JavaScript with no build step and no dependencies. Serve the `docs` folder with any web server:

```bash
git clone https://github.com/SiteQ8/NetMap.git
cd NetMap
python3 -m http.server 8000 --directory docs
```

Then open http://localhost:8000.

| File | What it does |
|---|---|
| `docs/index.html` | The sign-in screen and the frame of the inventory |
| `docs/js/db.js` | The database: nine stores in IndexedDB |
| `docs/js/app.js` | Accounts, the open inventory, moving between views, saving CSV |
| `docs/js/views.js` | What each view shows, the forms and the rehearsed scan |
| `docs/js/seed.js` | The made-up inventory of the demo account |

<!-- about -->
## The author and the book

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="360" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

NetMap is by [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait who leads security architecture at one of the largest financial institutions in the country and chairs cybersecurity risk committees in the financial sector in Kuwait and the Arabian Gulf.

Its information is used to update his textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). An operating system that nears the end of its support is added to the tool’s reports, and the book takes its examples of old systems from there. It adds:

- A complete asset register to copy, from the serial number to the owner and the end of the warranty (chapter 5, Principles of Security Engineering and Risk)
- Subnets and the devices in each, the map to draw before a network is segmented (chapter 8, Network and Cloud Security, Residency and Sovereignty)
- Ready lists of what teams tend to miss, such as systems leaving support and devices without an owner (chapter 8, Network and Cloud Security, Residency and Sovereignty)

The [About page](https://siteq8.github.io/NetMap/about/) shows where each of these lands in the book.

<br clear="both">

<div dir="rtl">

## عن الأداة والكتاب

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="360" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

&rlm;NetMap سجل لأصول تقنية المعلومات يعمل في المتصفح وتحفظ بياناته فيه، يدون الأجهزة وبرامجها وحساباتها وشبكاتها، وصاحب كل جهاز.

الأداة من إعداد [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات يقود هندسة الأمن في إحدى كبرى المؤسسات المالية في الكويت، ويرأس لجانا لمخاطر الأمن السيبراني في القطاع المالي في الكويت والخليج العربي.

تستخدم معلومات الأداة في تحديث كتابه [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/).

حين يقترب نظام تشغيل من نهاية دعمه يضاف إلى تقارير الأداة، ومنها تؤخذ أمثلة الأنظمة القديمة في فصل أمن الأنظمة.

- نموذج سجل أصول كامل الحقول، من الرقم التسلسلي إلى صاحب العهدة ونهاية الضمان (الفصل 3، إدارة المخاطر)
- الشبكات الفرعية وما في كل منها من أجهزة، وهي الخريطة التي ترسم قبل تجزئة الشبكة (الفصل 7، أمن الشبكات)
- قوائم جاهزة بما يغيب عن الفرق عادة، كالأنظمة التي انتهى دعمها والأجهزة التي لا صاحب لها (الفصل 8، أمن الأنظمة ونقاط النهاية)

في [صفحة عن الأداة](https://siteq8.github.io/NetMap/about/ar/) موضع كل إضافة من فصول الكتاب.

<br clear="both">

</div>
<!-- /about -->

## License

MIT, see [LICENSE](LICENSE).
