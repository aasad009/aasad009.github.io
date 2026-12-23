---
layout: research-topic
permalink: /fa/research/library/mooney-rivlin-two-test-design-calculator/
lang: fa
dir: rtl
alternate_url: /research/library/mooney-rivlin-two-test-design-calculator/
title: ماشین‌حساب طراحی دو آزمون برای مدل مونی–ریولین
description: با تغییر حد کشش و میزان نویز تنش، ترکیب‌های مختلف دو آزمون را مقایسه کنید.
kicker: ابزارهای بازتولیدپذیر مکانیک
lede: با یک مثال آموزشی کوچک و قابل اجرا، جفت کشیدگی‌های پیشنهادی را با لحاظ حدود صریح کشیدگی‌های شدنی و نویز تنش مقایسه کنید.
---

## اجرای ماشین‌حساب

این ابزار آموزشی دو مشاهدهٔ اسکالر تنش اسمی را در کشش‌های تجویزشده مقایسه می‌کند. مثال مستقلاً پیاده‌سازی شده و از پژوهش منتشرشدهٔ [اسدی و لکساری <bdi dir="ltr">(2025)</bdi>](https://doi.org/10.1016/j.jmbbm.2025.107104) دربارهٔ ژاکوبین تنش نسبت به خواص ماده، به‌ویژه جدول <bdi dir="ltr">2</bdi> و بخش <bdi dir="ltr">2.2</bdi>، الهام گرفته است. هدف بهینه‌سازی و نتایج عددی گزارش‌شدهٔ آن پژوهش را بازتولید نمی‌کند.

<form id="mr-design-form">
  <p><label>بیشینهٔ نسبت کشش تک‌محوره <input id="mr-ut" type="number" min="1.01" max="3" step="0.01" value="1.50" required></label></p>
  <p><label>بیشینهٔ نسبت کشش دومحورهٔ مساوی <input id="mr-eb" type="number" min="1.01" max="3" step="0.01" value="1.30" required></label></p>
  <p><label>انحراف معیار تنش اسمی تک‌محوره (kPa) <input id="mr-su" type="number" min="0.001" step="0.001" value="1" required></label></p>
  <p><label>انحراف معیار تنش اسمی دومحورهٔ مساوی (kPa) <input id="mr-se" type="number" min="0.001" step="0.001" value="1" required></label></p>
  <p><label><input id="mr-allow" type="checkbox" checked> اجازهٔ استفاده از مشاهدات دومحورهٔ مساوی</label></p>
  <button type="submit">مقایسهٔ طرح‌ها</button>
</form>
<pre id="mr-result" dir="rtl" aria-live="polite">نتایج پیش‌فرض در جدول پایین آمده است.</pre>
<script src="/research/library/mooney-rivlin-two-test-design-calculator/design.js"></script>
<script>
(function(){
var form=document.getElementById("mr-design-form"), out=document.getElementById("mr-result");
function read(id){return Number(document.getElementById(id).value);}
function show(d){return d?d.tests.map(function(t){return t.mode+" "+t.stretch.toFixed(4);}).join(" + ")+"\nدترمینان اطلاعات  "+d.det.toPrecision(5)+" kPa^-4\nعدد وضعیت ژاکوبین سفیدشده  "+d.condition.toPrecision(5)+"\nانحراف معیار پارامترها (kPa)  "+d.sd10.toPrecision(5)+", "+d.sd01.toPrecision(5):"در این شبکه هیچ جفتی با رتبهٔ عددی کامل یافت نشد.";}
form.addEventListener("submit",function(e){e.preventDefault();try{var r=window.MRDesign.design(read("mr-ut"),read("mr-eb"),read("mr-su"),read("mr-se"),document.getElementById("mr-allow").checked);out.textContent="بهترین جفت مجاز\n"+show(r.best)+"\n\nبهترین جفت صرفاً تک‌محوره\n"+show(r.ut);}catch(err){out.textContent="نسبت کشش باید بیشتر از ۱ و حداکثر ۳ باشد. انحراف معیار باید مثبت و مقادیر در دامنهٔ عددی مجاز باشند.";}});
})();
</script>

## آنچه محاسبه می‌شود

انرژی همسانگرد تراکم‌ناپذیر <bdi dir="ltr">W = C10(I1 − 3) + C01(I2 − 3)</bdi> را به کار ببرید. در کشش تک‌محوره <bdi dir="ltr">(UT)</bdi> با وجوه جانبی آزاد از تنش سطحی، تنش اسمی محوری <bdi dir="ltr">P = 2(λ − λ⁻²)(C10 + C01/λ)</bdi> است. در کشش دومحورهٔ مساوی <bdi dir="ltr">(EB)</bdi> با دو کشش برابر درون صفحه و راستای ضخامت آزاد از تنش سطحی، هر تنش اسمی درون صفحه <bdi dir="ltr">P = 2(λ − λ⁻⁵)(C10 + λ²C01)</bdi> است. دو مؤلفهٔ برابر تنش <bdi dir="ltr">EB</bdi> دو مشاهدهٔ مستقل به شمار **نمی‌روند**.

هر تنش اسکالر یک سطر شامل مشتق‌هایش نسبت به دو پارامتر، تقسیم بر انحراف معیار همان تنش، می‌سازد. برای دو سطر سفیدشدهٔ <bdi dir="ltr">a</bdi> و <bdi dir="ltr">b</bdi>، دترمینان اطلاعات <bdi dir="ltr">(a₁b₂ − a₂b₁)²</bdi> است. کد برای هر حالت فعال روی شبکهٔ یکنواخت کشش با <bdi dir="ltr">30</bdi> بازه همهٔ جفت‌های متمایز را جست‌وجو می‌کند و <bdi dir="ltr">λ = 1</bdi> و جفت‌های با کمبود رتبهٔ عددی را کنار می‌گذارد. این دترمینان بیشینه می‌شود و عدد وضعیت و انحراف معیارهای حاشیه‌ای حاصل از وارون ماتریس اطلاعات جداگانه گزارش می‌شوند. واحد هر دو پارامتر <bdi dir="ltr">kPa</bdi> است. با فرض‌های بیان‌شده، بیشینه کردن دترمینان مساحت بیضی کوواریانس گاوسی موضعی را کمینه می‌کند، اما لزوماً عدم‌قطعیت حاشیه‌ای هر پارامتر را کمینه نمی‌کند.

## مثال بازتولیدشده

برای <bdi dir="ltr">UT ≤ 1.50</bdi> و <bdi dir="ltr">EB ≤ 1.30</bdi> و خطاهای مستقل تنش اسمی با انحراف معیار <bdi dir="ltr">1 kPa</bdi>، اجرای جست‌وجوی پیش‌فرض نتایج زیر را می‌دهد.

| طرح | دترمینان اطلاعات <bdi dir="ltr">(kPa⁻⁴)</bdi> | عدد وضعیت <bdi dir="ltr">J</bdi> سفیدشده | انحراف معیار <bdi dir="ltr">C10</bdi> برحسب <bdi dir="ltr">kPa</bdi> | انحراف معیار <bdi dir="ltr">C01</bdi> برحسب <bdi dir="ltr">kPa</bdi> |
| --- | ---: | ---: | ---: | ---: |
| UT 1.5000 + EB 1.3000 | 19.8315 | 4.9218 | 0.8437 | 0.6626 |
| UT 1.2000 + UT 1.5000 | 0.1266 | 22.9209 | 4.6108 | 6.5796 |

اگر انحراف معیار تنش <bdi dir="ltr">EB</bdi> به <bdi dir="ltr">4 kPa</bdi> افزایش یابد، بهترین جفت مجاز <bdi dir="ltr">UT 1.5000 + EB 1.3000</bdi> با دترمینان <bdi dir="ltr">1.2395</bdi> است. این مثال‌ها محاسبات تحلیلی ساختگی‌اند و از مشاهدهٔ آزمایشگاهی به دست نیامده‌اند.

## بازتولید و بررسی

[design.js](/research/library/mooney-rivlin-two-test-design-calculator/design.js) را دریافت کنید و `node design.js` را در <bdi dir="ltr">Node.js</bdi> اجرا کنید. بستهٔ دیگری لازم نیست. برنامه پیش از گزارش مثال پیش‌فرض، خودآزمایی انجام می‌دهد. بررسی‌ها شامل تفاضل متناهی انرژی در مسیرهای تجویزشدهٔ بارگذاری، رد سطرهای تکین، اطلاعات متعامد معلوم، مقیاس‌بندی یکنواخت نویز و شمول مجموعهٔ مجاز هستند. هستهٔ ریاضی در محیط جاوااسکریپت اجرا شده است. یکپارچه‌سازی با وبگاه به بررسی پس از انتشار نیاز دارد. [مجوز کد](/research/library/mooney-rivlin-two-test-design-calculator/LICENSE.txt) <bdi dir="ltr">·</bdi> [فرادادهٔ استناد](/research/library/mooney-rivlin-two-test-design-calculator/CITATION.cff).

## فرض‌ها و محدودیت‌ها

این محاسبهٔ طراحی گاوسی موضعی دو پارامتر و دو مشاهده دارد. کشش دقیقاً معلوم است. خطاها مستقل‌اند و انحراف معیار تنش اسمی برای هر حالت ثابت و معلوم است. بارگذاری همگن است و مادهٔ تراکم‌ناپذیر، همسانگرد و الاستیک با خانوادهٔ منتخب توصیف می‌شود. تاریخچهٔ بار، عدم‌قطعیت نیرو یا مساحت، خطای وابسته به تنش، همبستگی خطاها، اثر گیره، شکست نمونه، هزینهٔ تجهیزات و عدم انطباق مدل لحاظ نشده‌اند. هزینهٔ هر مشاهده یکسان است. جست‌وجوی گسسته بهینگی پیوسته را تضمین نمی‌کند. کشش‌ها و امکان بارگذاری را با آزمایش بسنجید. دربارهٔ کاربرد بالینی یا بهینگی سراسری طرح چندآزمونی ادعایی مطرح نمی‌شود.

برای کالیبراسیون تمام‌میدان، عملگر مشاهده و کوواریانس متفاوت‌اند. [نیکولوف، ژو و استرادا <bdi dir="ltr">(2026)</bdi>](https://doi.org/10.1111/str.70031) میدان‌های مجازی مبتنی بر حساسیت را با اندازه‌گیری‌های حجمی شبیه‌سازی‌شده بررسی می‌کنند. این ماشین‌حساب روش آن‌ها را پیاده‌سازی نمی‌کند.

## منابع

- امیررضا اسدی و کاوه لکساری <bdi dir="ltr">(2025)</bdi>، [طراحی بهینهٔ آزمایش برای مشخصه‌یابی تکرارپذیر مواد هایپرالاستیک](https://doi.org/10.1016/j.jmbbm.2025.107104)، <bdi dir="ltr">Journal of the Mechanical Behavior of Biomedical Materials 170</bdi>، <bdi dir="ltr">107104</bdi>. [خلاصهٔ مقاله](/fa/publications/optimal-experimental-design/).
- [میدان‌های مجازی مبتنی بر حساسیت و تطبیق تغییرات برای کالیبراسیون مدل مادهٔ هایپرالاستیک](https://doi.org/10.1111/str.70031)، Strain 62(1)، e70031 (2026).

مطالب مرتبط با [اطلاعات فیشر](/fa/research/library/fisher-information-hyperelasticity/) و [کتابخانهٔ مرجع](/fa/research/library/).
