-- Update services to barbershop services
UPDATE public.services SET active = false WHERE active = true;

-- Insert barbershop services
INSERT INTO public.services (name, description, category, duration, price, popular, active) VALUES
('Klasično šišanje', 'Tradicionalno muško šišanje sa stiliziranjem', 'Šišanje', 30, 25, false, true),
('Premium šišanje', 'Luksuzno šišanje sa konsultacijom i stiliziranjem', 'Šišanje', 45, 40, true, true),
('Fade šišanje', 'Moderni fade sa preciznim prelazima', 'Šišanje', 40, 35, true, true),
('Oblikovanje brade', 'Profesionalno oblikovanje i uređivanje brade', 'Brada', 30, 20, false, true),
('Brijanje britvom', 'Tradicionalno mokro brijanje toplim ručnicima', 'Brada', 45, 30, true, true),
('Šišanje + Brada', 'Kompletno uređivanje kose i brade', 'Paketi', 60, 50, true, true),
('Premium tretman', 'Šišanje, brada, tretman lica i masaža', 'Paketi', 90, 80, false, true),
('Dječje šišanje', 'Šišanje za dječake do 12 godina', 'Šišanje', 25, 15, false, true),
('Pranje i stiliziranje', 'Pranje kose sa premium proizvodima i stiliziranje', 'Dodatno', 20, 15, false, true),
('Bojanje kose', 'Profesionalno bojanje i toniranje', 'Dodatno', 60, 45, false, true);

-- Update stylists to barbershop stylists
UPDATE public.stylists SET active = false WHERE active = true;

-- Insert barbershop stylists
INSERT INTO public.stylists (name, title, rating, specialties, active) VALUES
('Marko Kovač', 'Master Barber', 5.0, ARRAY['Fade', 'Klasični stilovi', 'Brijanje britvom'], true),
('Ivan Jurić', 'Senior Barber', 4.9, ARRAY['Moderni stilovi', 'Oblikovanje brade', 'Hair tattoo'], true),
('Petar Novak', 'Barber', 4.8, ARRAY['Klasično šišanje', 'Dječje šišanje', 'Stiliziranje'], true),
('Luka Matić', 'Senior Barber', 4.9, ARRAY['Premium tretmani', 'Bojanje', 'Kompleksni stilovi'], true);