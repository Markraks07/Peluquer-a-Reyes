document.addEventListener('DOMContentLoaded', () => {

    // 1. Cambio de Navbar al hacer scroll
    const navbar = document.getElementById('navbar');

    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // 2. Menú Móvil (Hamburguesa)
    const hamburger = document.querySelector('.hamburger');
    const navLinks = document.querySelector('.nav-links');
    const links = document.querySelectorAll('.nav-links li a');

    hamburger.addEventListener('click', () => {
        navLinks.classList.toggle('active');
        // Cambiar icono
        const icon = hamburger.querySelector('i');
        if (navLinks.classList.contains('active')) {
            icon.classList.remove('fa-bars');
            icon.classList.add('fa-times');
        } else {
            icon.classList.remove('fa-times');
            icon.classList.add('fa-bars');
        }
    });

    // Cerrar menú móvil al hacer clic en un enlace
    links.forEach(link => {
        link.addEventListener('click', () => {
            navLinks.classList.remove('active');
            hamburger.querySelector('i').classList.replace('fa-times', 'fa-bars');
        });
    });

    // 3. Animaciones Scroll Reveal (Intersection Observer)
    const revealElements = document.querySelectorAll('.reveal');

    const revealOptions = {
        threshold: 0.15, // Ejecuta cuando el 15% del elemento es visible
        rootMargin: "0px 0px -50px 0px"
    };

    const revealOnScroll = new IntersectionObserver(function (entries, observer) {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            }
            entry.target.classList.add('active');
            observer.unobserve(entry.target); // Dejar de observar una vez animado
        });
    }, revealOptions);

    revealElements.forEach(el => {
        revealOnScroll.observe(el);
    });

    // Configuración de Supabase
    const SUPABASE_URL = 'https://hjujifvdfgdpxtrowefw.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqdWppZnZkZmdkcHh0cm93ZWZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDgxOTAsImV4cCI6MjA5NjUyNDE5MH0.37SbUPUgbb_XRIbHmOV5Pn0kE_G-lXsbe3BqGI3F2U0';
    const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

    const form = document.getElementById('bookingForm');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();

            // Obtener valores
            const nombre = form.querySelector('input[type="text"]').value;
            const telefono = form.querySelector('input[type="tel"]').value;
            const servicio = form.querySelector('select').value;
            const fecha = form.querySelector('input[type="date"]').value;
            const hora = form.querySelector('input[type="time"]').value;
            const mensaje = form.querySelector('textarea').value;

            const btnSubmit = form.querySelector('button[type="submit"]');
            const originalText = btnSubmit.innerText;
            btnSubmit.innerText = 'Enviando...';
            btnSubmit.disabled = true;

            // Insertar en Supabase
            const { error } = await supabase.from('reservas').insert([
                { nombre, telefono, servicio, fecha, hora, mensaje }
            ]);

            btnSubmit.innerText = originalText;
            btnSubmit.disabled = false;

            if (error) {
                console.error('Error al guardar la reserva:', error);
                alert('Hubo un error al procesar tu reserva. Por favor, llámanos por teléfono.');
            } else {
                alert('¡Gracias! Hemos recibido tu solicitud de reserva. Nos pondremos en contacto contigo para confirmarla.');
                form.reset();
            }
        });
    }
});