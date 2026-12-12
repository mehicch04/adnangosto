alter table public.transformations
  add column if not exists gender text not null default 'muski'
    check (gender in ('muski', 'zenski')),
  add column if not exists featured boolean not null default false,
  add column if not exists images text[] not null default '{}';

update public.transformations
set featured = true
where image like '/images/transformacije/%';

insert into public.transformations (image, images, alt, category, gender, position, featured, is_active)
select v.image, v.images, v.alt, v.category, v.gender, v.position, false, true
from (values
  ('/images/klijenti/k01-1.jpg', array['/images/klijenti/k01-2.jpg', '/images/klijenti/k01-3.jpg', '/images/klijenti/k01-4.jpg', '/images/klijenti/k01-5.jpg', '/images/klijenti/k01-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -99),
  ('/images/klijenti/k02-1.jpg', array['/images/klijenti/k02-2.jpg', '/images/klijenti/k02-3.jpg']::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'takmicari', 'zenski', -98),
  ('/images/klijenti/k03-1.jpg', array['/images/klijenti/k03-2.jpg', '/images/klijenti/k03-3.jpg', '/images/klijenti/k03-4.jpg', '/images/klijenti/k03-5.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -97),
  ('/images/klijenti/k04-1.jpg', array['/images/klijenti/k04-2.jpg', '/images/klijenti/k04-3.jpg', '/images/klijenti/k04-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -96),
  ('/images/klijenti/k05-1.jpg', array['/images/klijenti/k05-2.jpg', '/images/klijenti/k05-3.jpg', '/images/klijenti/k05-4.jpg', '/images/klijenti/k05-5.jpg', '/images/klijenti/k05-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -95),
  ('/images/klijenti/k06-1.jpg', array['/images/klijenti/k06-2.jpg', '/images/klijenti/k06-3.jpg', '/images/klijenti/k06-4.jpg', '/images/klijenti/k06-5.jpg', '/images/klijenti/k06-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -94),
  ('/images/klijenti/k07-1.jpg', array['/images/klijenti/k07-2.jpg', '/images/klijenti/k07-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -93),
  ('/images/klijenti/k08-1.jpg', array['/images/klijenti/k08-2.jpg', '/images/klijenti/k08-3.jpg', '/images/klijenti/k08-4.jpg', '/images/klijenti/k08-5.jpg', '/images/klijenti/k08-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -92),
  ('/images/klijenti/k09-1.jpg', array['/images/klijenti/k09-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -91),
  ('/images/klijenti/k10-1.jpg', array['/images/klijenti/k10-2.jpg', '/images/klijenti/k10-3.jpg', '/images/klijenti/k10-4.jpg', '/images/klijenti/k10-5.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -90),
  ('/images/klijenti/k11-1.jpg', array['/images/klijenti/k11-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'takmicari', 'muski', -89),
  ('/images/klijenti/k12-1.jpg', array['/images/klijenti/k12-2.jpg', '/images/klijenti/k12-3.jpg', '/images/klijenti/k12-4.jpg']::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'rekreativci', 'zenski', -88),
  ('/images/klijenti/k13-1.jpg', array['/images/klijenti/k13-2.jpg']::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'rekreativci', 'zenski', -87),
  ('/images/klijenti/k14-1.jpg', '{}'::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'rekreativci', 'zenski', -86),
  ('/images/klijenti/k15-1.jpg', '{}'::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'rekreativci', 'zenski', -85),
  ('/images/klijenti/k16-1.jpg', '{}'::text[], 'Transformacija klijentice: fotografije prije i poslije suradnje', 'rekreativci', 'zenski', -84),
  ('/images/klijenti/k17-1.jpg', array['/images/klijenti/k17-2.jpg', '/images/klijenti/k17-3.jpg', '/images/klijenti/k17-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -83),
  ('/images/klijenti/k18-1.jpg', array['/images/klijenti/k18-2.jpg', '/images/klijenti/k18-3.jpg', '/images/klijenti/k18-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -82),
  ('/images/klijenti/k19-1.jpg', array['/images/klijenti/k19-2.jpg', '/images/klijenti/k19-3.jpg', '/images/klijenti/k19-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -81),
  ('/images/klijenti/k20-1.jpg', array['/images/klijenti/k20-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -80),
  ('/images/klijenti/k21-1.jpg', array['/images/klijenti/k21-2.jpg', '/images/klijenti/k21-3.jpg', '/images/klijenti/k21-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -79),
  ('/images/klijenti/k22-1.jpg', array['/images/klijenti/k22-2.jpg', '/images/klijenti/k22-3.jpg', '/images/klijenti/k22-4.jpg', '/images/klijenti/k22-5.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -78),
  ('/images/klijenti/k23-1.jpg', array['/images/klijenti/k23-2.jpg', '/images/klijenti/k23-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -77),
  ('/images/klijenti/k24-1.jpg', array['/images/klijenti/k24-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -76),
  ('/images/klijenti/k25-1.jpg', array['/images/klijenti/k25-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -75),
  ('/images/klijenti/k26-1.jpg', array['/images/klijenti/k26-2.jpg', '/images/klijenti/k26-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -74),
  ('/images/klijenti/k27-1.jpg', array['/images/klijenti/k27-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -73),
  ('/images/klijenti/k28-1.jpg', array['/images/klijenti/k28-2.jpg', '/images/klijenti/k28-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -72),
  ('/images/klijenti/k29-1.jpg', array['/images/klijenti/k29-2.jpg', '/images/klijenti/k29-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -71),
  ('/images/klijenti/k30-1.jpg', array['/images/klijenti/k30-2.jpg', '/images/klijenti/k30-3.jpg', '/images/klijenti/k30-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -70),
  ('/images/klijenti/k31-1.jpg', array['/images/klijenti/k31-2.jpg', '/images/klijenti/k31-3.jpg', '/images/klijenti/k31-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -69),
  ('/images/klijenti/k32-1.jpg', array['/images/klijenti/k32-2.jpg', '/images/klijenti/k32-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -68),
  ('/images/klijenti/k33-1.jpg', array['/images/klijenti/k33-2.jpg', '/images/klijenti/k33-3.jpg', '/images/klijenti/k33-4.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -67),
  ('/images/klijenti/k34-1.jpg', array['/images/klijenti/k34-2.jpg', '/images/klijenti/k34-3.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -66),
  ('/images/klijenti/k35-1.jpg', array['/images/klijenti/k35-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -65),
  ('/images/klijenti/k36-1.jpg', array['/images/klijenti/k36-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -64),
  ('/images/klijenti/k37-1.jpg', array['/images/klijenti/k37-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -63),
  ('/images/klijenti/k38-1.jpg', array['/images/klijenti/k38-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -62),
  ('/images/klijenti/k39-1.jpg', array['/images/klijenti/k39-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -61),
  ('/images/klijenti/k40-1.jpg', array['/images/klijenti/k40-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -60),
  ('/images/klijenti/k41-1.jpg', array['/images/klijenti/k41-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -59),
  ('/images/klijenti/k42-1.jpg', array['/images/klijenti/k42-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -58),
  ('/images/klijenti/k43-1.jpg', array['/images/klijenti/k43-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -57),
  ('/images/klijenti/k44-1.jpg', array['/images/klijenti/k44-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -56),
  ('/images/klijenti/k45-1.jpg', array['/images/klijenti/k45-2.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -55),
  ('/images/klijenti/k46-1.jpg', '{}'::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -54),
  ('/images/klijenti/k47-1.jpg', '{}'::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -53),
  ('/images/klijenti/k48-1.jpg', '{}'::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -52),
  ('/images/klijenti/k49-1.jpg', '{}'::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -51),
  ('/images/klijenti/k50-1.jpg', array['/images/klijenti/k50-2.jpg', '/images/klijenti/k50-3.jpg', '/images/klijenti/k50-4.jpg', '/images/klijenti/k50-5.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -50),
  ('/images/klijenti/k51-1.jpg', array['/images/klijenti/k51-2.jpg', '/images/klijenti/k51-3.jpg', '/images/klijenti/k51-4.jpg', '/images/klijenti/k51-5.jpg', '/images/klijenti/k51-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -49),
  ('/images/klijenti/k52-1.jpg', array['/images/klijenti/k52-2.jpg', '/images/klijenti/k52-3.jpg', '/images/klijenti/k52-4.jpg', '/images/klijenti/k52-5.jpg', '/images/klijenti/k52-6.jpg']::text[], 'Transformacija klijenta: fotografije prije i poslije suradnje', 'rekreativci', 'muski', -48)
) as v(image, images, alt, category, gender, position)
where not exists (select 1 from public.transformations where image like '/images/klijenti/%');
