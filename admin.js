// Configuración de Supabase (¡Variable cambiada a supabaseAdmin!)
const SUPABASE_URL = 'https://hjujifvdfgdpxtrowefw.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImhqdWppZnZkZmdkcHh0cm93ZWZ3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODA5NDgxOTAsImV4cCI6MjA5NjUyNDE5MH0.37SbUPUgbb_XRIbHmOV5Pn0kE_G-lXsbe3BqGI3F2U0';
const supabaseAdmin = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos del DOM
const loginView = document.getElementById('loginView');
const dashboardView = document.getElementById('dashboardView');
const loginForm = document.getElementById('loginForm');
const btnLogout = document.getElementById('btnLogout');
const reservasList = document.getElementById('reservasList');
const historialList = document.getElementById('historialList');

document.addEventListener('DOMContentLoaded', async () => {
    // 1. Comprobar si ya hay una sesión activa
    const { data: { session } } = await supabaseAdmin.auth.getSession();
    if (session) {
        showDashboard();
    } else {
        showLogin();
    }
});

// 2. Lógica de Login
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const btnSubmit = loginForm.querySelector('button');

    btnSubmit.innerText = 'Comprobando...';

    const { data, error } = await supabaseAdmin.auth.signInWithPassword({ email, password });

    btnSubmit.innerText = 'Entrar';

    if (error) {
        alert('Credenciales incorrectas. Verifica el correo y la contraseña.');
    } else {
        showDashboard();
    }
});

// 3. Lógica de Logout
btnLogout.addEventListener('click', async () => {
    await supabaseAdmin.auth.signOut();
    showLogin();
});

// 4. Mostrar vistas
function showLogin() {
    loginView.style.display = 'block';
    dashboardView.style.display = 'none';
}

function showDashboard() {
    loginView.style.display = 'none';
    dashboardView.style.display = 'block';
    loadReservas();
}

// 5. Cargar reservas desde Supabase
async function loadReservas() {
    const { data: reservas, error } = await supabaseAdmin
        .from('reservas')
        .select('*')
        .order('created_at', { ascending: false });

    if (error) {
        console.error('Error al cargar reservas:', error);
        reservasList.innerHTML = '<p>Error al cargar los datos.</p>';
        return;
    }

    if (reservas.length === 0) {
        reservasList.innerHTML = '<p>No hay reservas pendientes.</p>';
        return;
    }

    renderReservas(reservas);
}

// 6. Dibujar las tarjetas en pantalla separando activas e historial
function renderReservas(reservas) {
    reservasList.innerHTML = '';
    historialList.innerHTML = ''; // Limpiar ambos contenedores

    // Obtener la fecha exacta de hoy en formato YYYY-MM-DD
    const hoyObj = new Date();
    const año = hoyObj.getFullYear();
    const mes = String(hoyObj.getMonth() + 1).padStart(2, '0');
    const dia = String(hoyObj.getDate()).padStart(2, '0');
    const fechaHoy = `${año}-${mes}-${dia}`;

    let activas = 0;
    let pasadas = 0;

    reservas.forEach(res => {
        // Formatear fecha para lectura
        const dateObj = new Date(res.fecha);
        const dateStr = dateObj.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });

        // Clase de color según el estado
        let statusClass = '';
        if (res.estado === 'Pendiente') statusClass = 'pendiente';
        if (res.estado === 'Confirmada') statusClass = 'confirmada';
        if (res.estado === 'Cancelada') statusClass = 'cancelada';

        const card = document.createElement('div');
        card.className = 'reserva-card glass';
        card.innerHTML = `
            <h4>${res.nombre}</h4>
            <p><i class="fas fa-phone"></i> ${res.telefono}</p>
            <p><i class="fas fa-cut"></i> ${res.servicio}</p>
            <p><i class="far fa-calendar-alt"></i> ${dateStr}</p>
            <p><i class="far fa-clock"></i> ${res.hora.substring(0, 5)} h</p>
            ${res.mensaje ? `<p><i class="fas fa-comment"></i> <em>${res.mensaje}</em></p>` : ''}
            
            <select class="status-select ${statusClass}" data-id="${res.id}">
                <option value="Pendiente" ${res.estado === 'Pendiente' ? 'selected' : ''}>⏳ Pendiente</option>
                <option value="Confirmada" ${res.estado === 'Confirmada' ? 'selected' : ''}>✅ Confirmada</option>
                <option value="Cancelada" ${res.estado === 'Cancelada' ? 'selected' : ''}>❌ Cancelada</option>
            </select>
        `;

        // EL TRUCO: Comparar fechas para ver dónde poner la tarjeta
        if (res.fecha < fechaHoy) {
            historialList.appendChild(card);
            pasadas++;
        } else {
            reservasList.appendChild(card);
            activas++;
        }
    });

    // Mensajes si alguna zona está vacía
    if (activas === 0) reservasList.innerHTML = '<p style="grid-column: 1/-1; text-align:center;">No hay reservas próximas.</p>';
    if (pasadas === 0) historialList.innerHTML = '<p style="grid-column: 1/-1; text-align:center;">El historial está vacío.</p>';

    // Añadir eventos a los selectores de estado para actualizar Supabase
    document.querySelectorAll('.status-select').forEach(select => {
        select.addEventListener('change', async (e) => {
            const id = e.target.getAttribute('data-id');
            const nuevoEstado = e.target.value;

            e.target.className = `status-select ${nuevoEstado.toLowerCase()}`;

            const { error } = await supabaseAdmin
                .from('reservas')
                .update({ estado: nuevoEstado })
                .eq('id', id);

            if (error) {
                alert('No se pudo actualizar el estado. Revisa tu conexión.');
                console.error(error);
            }
        });
    });
}