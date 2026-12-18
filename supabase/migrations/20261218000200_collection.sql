-- New collection. Existing slugs and their photos remain untouched.
insert into public.categories(id,name,slug,image_url) values ('10000000-0000-4000-8000-000000000010','گوشواره','earrings','/catalog/183-0.webp') on conflict do nothing;
insert into public.categories(id,name,slug,image_url) values ('10000000-0000-4000-8000-000000000011','کیف','bags','/catalog/174-0.webp') on conflict do nothing;
insert into public.categories(id,name,slug,image_url) values ('10000000-0000-4000-8000-000000000012','عینک','glasses','/catalog/157-0.webp') on conflict do nothing;
insert into public.categories(id,name,slug,image_url) values ('10000000-0000-4000-8000-000000000013','ساعت','watches','/catalog/193-0.webp') on conflict do nothing;

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000183','mint-check','گوشواره شطرنجی پسته','حلقه‌های درشت با طرح شطرنجی و قفل میخی، مناسب کنار موهای جمع‌شده.','بعد از استفاده با دستمال خشک تمیز و در جعبه جدا نگهداری کنید.','360000','3','true','{سبز,سفید}','[{"key":"رنگ","value":"سبز و سفید"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='earrings')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/183-0.webp','/catalog/183-1.webp','/catalog/183-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000174','sky-tote','کیف آبی آسمان','فرم ذوزنقه‌ای با دو دسته کوتاه و فضای کافی برای دفتر و وسایل روزانه.','برای حفظ فرم کیف، هنگام نگهداری داخل آن کاغذ نرم بگذارید.','1540000','4','true','{آبی روشن}','[{"key":"رنگ","value":"آبی روشن"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='bags')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/174-0.webp','/catalog/174-1.webp','/catalog/174-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000157','pixel-party','عینک پیکسلی','فریم پله‌ای با طرح پیکسلی برای مهمانی و عکاسی.','با دستمال میکروفایبر تمیز کنید و در قاب بگذارید.','490000','5','true','{قرمز}','[{"key":"رنگ","value":"قرمز"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='glasses')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/157-0.webp','/catalog/157-1.webp','/catalog/157-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000193','blue-hour','ساعت نیمه‌شب','صفحه سرمه‌ای با نشانگرهای خطی و بند فلزی طلایی.','پیش از شستن دست‌ها ساعت را باز کنید و بند را خشک نگه دارید.','2280000','6','true','{طلایی,سرمه‌ای}','[{"key":"رنگ","value":"طلایی و سرمه‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='watches')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/193-0.webp','/catalog/193-1.webp','/catalog/193-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000182','jade-drop','گوشواره قطره یشم','آویز اشکی تراش‌دار با قاب طلایی که با حرکت سر نور را بازتاب می‌دهد.','بعد از استفاده با دستمال خشک تمیز و در جعبه جدا نگهداری کنید.','620000','7','false','{سبز تیره}','[{"key":"رنگ","value":"سبز تیره"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='earrings')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/182-0.webp','/catalog/182-1.webp','/catalog/182-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000184','palm-leaf','گوشواره برگ انجیری','آویز پهن با برش‌های برگ انجیری و میخ دایره‌ای تیره.','بعد از استفاده با دستمال خشک تمیز و در جعبه جدا نگهداری کنید.','280000','8','false','{خردلی}','[{"key":"رنگ","value":"خردلی"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='earrings')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/184-0.webp','/catalog/184-1.webp','/catalog/184-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000172','indigo-bag','کیف دستی نیلی','بدنه مستطیلی ایستاده با دسته‌های گرد و جیب بیرونی.','برای حفظ فرم کیف، هنگام نگهداری داخل آن کاغذ نرم بگذارید.','1280000','9','false','{نیلی}','[{"key":"رنگ","value":"نیلی"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='bags')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/172-0.webp','/catalog/172-1.webp','/catalog/172-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000173','caramel-bag','کیف کاراملی','کیف دوشی با دسته بلند، بدنه نرم و زیپ جلویی برای وسایل کوچک.','برای حفظ فرم کیف، هنگام نگهداری داخل آن کاغذ نرم بگذارید.','1750000','10','false','{قهوه‌ای}','[{"key":"رنگ","value":"قهوه‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='bags')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/173-0.webp','/catalog/173-1.webp','/catalog/173-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000175','snow-pack','کوله برفی','کوله کوچک با درپوش یک‌تکه و بندهای قابل تنظیم.','برای حفظ فرم کیف، هنگام نگهداری داخل آن کاغذ نرم بگذارید.','1390000','11','false','{سفید}','[{"key":"رنگ","value":"سفید"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='bags')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/175-0.webp','/catalog/175-1.webp','/catalog/175-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000176','black-bag','کیف دستی شب','کیف دسته‌کوتاه با یراق طلایی و بدنه مشکی ساده.','برای حفظ فرم کیف، هنگام نگهداری داخل آن کاغذ نرم بگذارید.','1690000','3','false','{مشکی}','[{"key":"رنگ","value":"مشکی"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='bags')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/176-0.webp','/catalog/176-1.webp','/catalog/176-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000154','retro-shade','عینک رترو','فریم تیره با گوشه‌های کشیده و عدسی یکدست دودی.','با دستمال میکروفایبر تمیز کنید و در قاب بگذارید.','810000','4','false','{دودی}','[{"key":"رنگ","value":"دودی"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='glasses')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/154-0.webp','/catalog/154-1.webp','/catalog/154-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000155','mist-aviator','عینک خلبانی مه','پل فلزی دوبل و عدسی‌های اشکی با طیف خاکستری.','با دستمال میکروفایبر تمیز کنید و در قاب بگذارید.','920000','5','false','{خاکستری}','[{"key":"رنگ","value":"خاکستری"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='glasses')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/155-0.webp','/catalog/155-1.webp','/catalog/155-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000156','mint-frame','عینک نعناعی','فریم چندضلعی باریک با شیشه سبز و دسته‌های مشکی.','با دستمال میکروفایبر تمیز کنید و در قاب بگذارید.','740000','6','false','{سبز}','[{"key":"رنگ","value":"سبز"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='glasses')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/156-0.webp','/catalog/156-1.webp','/catalog/156-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000158','clear-frame','عینک کریستال','فریم شفاف و یکپارچه با گوشه‌های زاویه‌دار و جزئیات طلایی.','با دستمال میکروفایبر تمیز کنید و در قاب بگذارید.','680000','7','false','{شفاف}','[{"key":"رنگ","value":"شفاف"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='glasses')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/158-0.webp','/catalog/158-1.webp','/catalog/158-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000190','graphite-time','ساعت گرافیت','صفحه تیره با نشانگرهای روشن و بند فلزی پهن.','پیش از شستن دست‌ها ساعت را باز کنید و بند را خشک نگه دارید.','2480000','8','false','{نقره‌ای}','[{"key":"رنگ","value":"نقره‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='watches')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/190-0.webp','/catalog/190-1.webp','/catalog/190-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000191','lunar-time','ساعت ماه‌نما','بند قهوه‌ای با بافت برجسته و نشان ماه روی صفحه روشن.','پیش از شستن دست‌ها ساعت را باز کنید و بند را خشک نگه دارید.','3190000','9','false','{قهوه‌ای}','[{"key":"رنگ","value":"قهوه‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='watches')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/191-0.webp','/catalog/191-1.webp','/catalog/191-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000192','sun-time','ساعت دورنگ خورشید','ترکیب دو رنگ در بند فلزی، با قاب طلایی دور صفحه تیره.','پیش از شستن دست‌ها ساعت را باز کنید و بند را خشک نگه دارید.','2950000','10','false','{طلایی,نقره‌ای}','[{"key":"رنگ","value":"طلایی و نقره‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='watches')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/192-0.webp','/catalog/192-1.webp','/catalog/192-2.webp']) with ordinality as images(photo,i);

with added as (insert into public.products(id,slug,name,description,usage_text,price,stock_quantity,featured,tags,specs) values ('20000000-0000-4000-8000-000000000194','noir-time','ساعت شب‌تاب','صفحه گرد مشکی با عقربه‌های باریک و بند نقره‌ای.','پیش از شستن دست‌ها ساعت را باز کنید و بند را خشک نگه دارید.','2130000','11','false','{مشکی,نقره‌ای}','[{"key":"رنگ","value":"مشکی و نقره‌ای"}]') on conflict do nothing returning id),
linked as (insert into public.product_categories select added.id,c.id from added,public.categories c where c.slug='watches')
insert into public.product_images(product_id,url,sort_order) select added.id,photo,i-1 from added,unnest(array['/catalog/194-0.webp','/catalog/194-1.webp','/catalog/194-2.webp']) with ordinality as images(photo,i);
