# <img src="docs/about/mark.svg" width="36" height="36" alt="" align="center"> NetMap

<!-- film -->
![Ten seconds of NetMap: a name is typed into a list of 87 invented devices and four come up, one is handed back, and the record of the one still missing is opened](docs/about/flow.gif)

A register of your devices and who holds each one.

**[Open it](https://siteq8.github.io/NetMap/)** | [How it works](https://siteq8.github.io/NetMap/about/) | [بالعربية](#بالعربية)
<!-- /film -->

It records devices, the software installed on them, the accounts found on them and the networks they sit in, and it turns the record into ready reports on what needs attention. You write the list yourself, because a page in a browser cannot look for anything on a network.

There is no server. The inventory is a database in your own browser and nothing is sent anywhere. The demo account is there to look around in, and an account of your own starts empty.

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
## In my textbook

<a href="https://cyberingulf.3li.info/"><img src="docs/about/books-en.webp" width="280" align="right" alt="The two books standing side by side, the English textbook in front and the Arabic reference behind it"></a>

A register with these same fields, from the serial number to the end of the warranty, is in chapter 5 of my textbook, [Cybersecurity in the Gulf](https://cyberingulf.3li.info/). Chapter 8 starts from it when a network is divided into parts, and takes its examples of ageing systems from its reports.

NetMap is the work of [Ali AlEnezi](https://3li.info), a senior security architect in Kuwait. [My other tools](https://github.3li.info/)

<br clear="both">

<div dir="rtl">

## بالعربية

<!-- film-ar -->
سجل لأجهزة المؤسسة ومن في عهدته كل جهاز.

**[افتحها](https://siteq8.github.io/NetMap/)** | [شرحها](https://siteq8.github.io/NetMap/about/ar/)
<!-- /film-ar -->

<a href="https://gulfcyber.3li.info/"><img src="docs/about/books-ar.webp" width="280" align="left" alt="الكتابان واقفان جنبا إلى جنب، المرجع العربي في الأمام والكتاب الإنجليزي خلفه"></a>

في الفصل الثالث من كتابي [«المرجع الخليجي الشامل في الأمن السيبراني»](https://gulfcyber.3li.info/) سجل أصول بهذه الخانات نفسها من الرقم التسلسلي إلى نهاية الضمان، ومنه يبدأ الفصل السابع حين يقسم الشبكة، ومن تقاريره يأخذ الفصل الثامن أمثلته على الأنظمة القديمة.

&rlm;NetMap من عمل [علي العنزي](https://3li.info)، وهو مهندس وقيادي في أمن المعلومات في الكويت، و[هذه بقية أدواتي](https://github.3li.info/ar/).

<br clear="both">

</div>
<!-- /about -->

## License

MIT, see [LICENSE](LICENSE).
