---
layout: research-topic
permalink: /fa/research/library/mooney-rivlin-identifiability/
lang: fa
dir: rtl
alternate_url: /research/library/mooney-rivlin-identifiability/
title: چه زمانی می‌توان ضرایب مونی–ریولین را از هم تفکیک کرد؟
description: بررسی می‌کنیم که کدام اندازه‌گیری‌ها برای تعیین جداگانهٔ دو ضریب مدل اطلاعات کافی دارند.
kicker: کتابخانهٔ مرجع مکانیک
lede: راهنمای فنی شناسایی‌پذیری پارامترهای مونی–ریولین، همراه با روش‌ها، فرض‌ها و پژوهش‌های اصلی.
---

## مفاهیم اصلی

برای انرژی تراکم‌ناپذیر <bdi dir="ltr">W = C10(I1 − 3) + C01(I2 − 3)</bdi>، مدول برشی در تغییرشکل بی‌نهایت کوچک <bdi dir="ltr">μ = 2(C10 + C01)</bdi> است. در کشیدگی همگن تک‌محورهٔ <bdi dir="ltr">λ</bdi> با سطوح جانبی آزاد، تنش اسمی <bdi dir="ltr">2(C10 + C01/λ)(λ − λ⁻²)</bdi> است. نزدیک <bdi dir="ltr">λ = 1</bdi> حساسیت‌ها به هم‌خطی میل می‌کنند.

## شواهد پژوهشی و محدودیت‌ها

سنجه‌های تنش سازگار و در صورت امکان بارهای متناهی مکمل به کار ببرید. عدم قطعیت تک‌تک ضرایب و مجموع آن‌ها را گزارش کنید. طراحی بهینهٔ آزمایش <bdi dir="ltr">(OED)</bdi> تفکیک‌پذیری وابسته به بار و <bdi dir="ltr">PI-UNet</bdi> بازیابی مکانی ضرایب را در آزمون‌های معیار سه‌بعدی مصنوعی کنترل‌شده بررسی می‌کند.

## چرا ضریب برازش‌شدهٔ نئوهوکین می‌تواند با کشیدگی تغییر کند؟

پژوهش آزمایشگاهی اخیر فن و همکاران (<bdi dir="ltr">2026</bdi>، *<bdi dir="ltr">Materials</bdi>*) کالیبراسیون لاستیک سیلیکونی با بخش‌بندی وابسته به کشیدگی و داده‌های بارگذاری وزن‌دار را گزارش می‌کند. این راهبرد پرسشی برای تشخیص خطا پیش می‌آورد. آیا تغییر ضریب برازش‌شده نشانهٔ تغییر خواص ذاتی ماده است یا محدودیت شکل قانون ساختاری منتخب؟

برای نمونهٔ تراکم‌ناپذیر، همگن و همسانگرد در کشش تک‌محوره با وجوه جانبی آزاد، دور از <bdi dir="ltr">λ = 1</bdi> ضریب ظاهری نئوهوکین را از تنش اسمی <bdi dir="ltr">P</bdi> به‌صورت <bdi dir="ltr">C</bdi>_<bdi dir="ltr">app = P/</bdi>[<bdi dir="ltr">2(λ − λ⁻²)</bdi>] تعریف کنید. قانون نئوهوکین با ضریب ثابت، <bdi dir="ltr">C</bdi>_<bdi dir="ltr">app</bdi> ثابت پیش‌بینی می‌کند. قانون دوپارامتری مونی–ریولین <bdi dir="ltr">C</bdi>_<bdi dir="ltr">app = C10 + C01/λ</bdi> می‌دهد. بنابراین حتی با ضرایب ثابت مونی–ریولین، این شاخص می‌تواند تغییرات نظام‌مند داشته باشد.

برای مثال تحلیلی، <bdi dir="ltr">C10 = 0.6 kPa</bdi> و <bdi dir="ltr">C01 = 0.4 kPa</bdi> را انتخاب کنید.

| کشیدگی <bdi dir="ltr">λ</bdi> | ضریب ظاهری نئوهوکین <bdi dir="ltr">(kPa)</bdi> |
| ---: | ---: |
| 1.02 | 0.9922 |
| 1.50 | 0.8667 |
| 2.00 | 0.8000 |

مقادیر از قانون یادشده محاسبه شده‌اند و اندازه‌گیری آزمایشگاهی نیستند. برای خطاهای جمعی مستقل تنش اسمی با انحراف معیار <bdi dir="ltr">s</bdi>_<bdi dir="ltr">P</bdi> و کشیدگی دقیق، انحراف معیار شاخص <bdi dir="ltr">s</bdi>_<bdi dir="ltr">P/</bdi>[<bdi dir="ltr">2</bdi>&#124;<bdi dir="ltr">λ − λ⁻²</bdi>&#124;] است. تقسیم نزدیک حالت تغییرشکل‌نیافته به نویز حساس می‌شود. رسم <bdi dir="ltr">C</bdi>_<bdi dir="ltr">app</bdi> برحسب <bdi dir="ltr">1/λ</bdi> می‌تواند انحراف از روند خطی مورد انتظار را آشکار کند، ولی برازش داده‌های اصلی تنش با وزن متناسب با عدم قطعیتشان از برازش بدون وزن داده‌های تبدیل‌شده بهتر است. اگر کشیدگی نیز نامطمئن باشد، رابطهٔ سادهٔ واریانس دیگر کافی نیست.

[مطالعهٔ منتشرشدهٔ <bdi dir="ltr">OED</bdi> اسدی و لکساری](https://doi.org/10.1016/j.jmbbm.2025.107104) با ژاکوبین تنش نسبت به پارامترهای ماده، حساسیت درون خانوادهٔ منتخب را کمی و آرایش‌های اطلاع‌بخش بارگذاری را انتخاب می‌کند. شاخص بالا از جبر عمومی قانون ساختاری به دست می‌آید و نتیجهٔ اندازه‌گیری آن مقاله نیست. راهبرد آزمایشگاهی مکمل، مقایسهٔ مدل‌های دارای ضرایب ثابت با شیوه‌های بارگذاری کنارگذاشته‌شده، سنجه‌های سازگار تنش و آزمون‌های مکرر است. در کاربرد قانون تکه‌ای در شبیه‌سازی اجزای محدود، پیوستگی تنش، رفتار مناسب سختی مماسی و استخراج صورت‌بندی از انرژی سازگار را نیز بررسی کنید. باقیماندهٔ کوچک‌تر کالیبراسیون به‌تنهایی هیچ‌یک را ثابت نمی‌کند. وابستگی به نرخ، آسیب، تراکم‌پذیری و خطاهای اندازه‌گیری هم می‌توانند روندهای نظام‌مند ایجاد کنند.

پژوهش‌های کالیبراسیون *<bdi dir="ltr">Materials</bdi>* در ادامه به رویکردهای متفاوت برازش می‌پردازند و اعتبارسنجی آزمایشگاهی این شاخص یا پروتکل <bdi dir="ltr">OED</bdi> برای همهٔ فرمولاسیون‌های سیلیکون را اثبات نمی‌کنند.

## منابع منتخب

- Asadi & Laksari. [Optimal Experimental Design for Repeatable Hyperelastic Material Characterization](/fa/publications/optimal-experimental-design/). 2025, JMBBM. [DOI](https://doi.org/10.1016/j.jmbbm.2025.107104) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/40614648/).
- Asadi & Laksari. [Stress-Constrained Physics-Informed UNet for Voxel-Wise Multiparameter Hyperelastic Inversion in Volumetric Medical Imaging](/fa/publications/pi-unet/). 2026, Annals of Biomedical Engineering. [DOI](https://doi.org/10.1007/s10439-026-04321-4) · [PubMed](https://pubmed.ncbi.nlm.nih.gov/42542989/).
- Ogden, Saccomandi & Sgura (2004). [Fitting hyperelastic models to experimental data](https://doi.org/10.1007/s00466-004-0593-y).
- Treloar (1944). [Stress-strain data for vulcanised rubber under various types of deformation](https://doi.org/10.1039/TF9444000059).

- Fan et al. (2026). [Piecewise Parameter Optimization of the Neo-Hookean Model for Hyperelastic Silicone Rubber with Large Deformation](https://doi.org/10.3390/ma19132789). *Materials*, 19(13), 2789.
- Hou et al. (2022). [Parameters Identification of Rubber-like Hyperelastic Material Based on General Regression Neural Network](https://doi.org/10.3390/ma15113776). *Materials*, 15(11), 3776.

این راهنمای آموزشی به پژوهش مشترک نویسندهٔ وبگاه مربوط است و مقالهٔ داوری‌شده نیست.

[همهٔ راهنماهای پژوهشی](/fa/research/library/)
