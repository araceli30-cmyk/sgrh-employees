const app = document.querySelector('#app');
const $ = (s) => document.querySelector(s);
const state = { emp: { q: '', gender: '', dept: '', page: 1 }, depPage: 1, incEstatus: '', prefillEmp: '' };
const CIUDAD = { nombre: 'Guadalajara', lat: 20.67, lon: -103.35 }; 

async function api(url, opts) {
  const res = await fetch(url, opts);
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((json.errores && json.errores.join('. ')) || json.mensaje || 'Error en la petición');
  return json;
}
const enviar = (url, method, body) =>
  api(url, { method, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/'/g, '&#39;');
const fechaFin = (d) => (d === '9999-01-01' ? 'Actual' : d);
const dinero = (n) => '$' + Number(n).toLocaleString('en-US');
const badge = (est) => `<span class='badge ${est}'>${est.replace('_', ' ')}</span>`;

function pager(container, page, totalPages, onChange) {
  const el = document.createElement('div');
  el.className = 'pager';
  el.innerHTML = `<button data-d='-1' ${page <= 1 ? 'disabled' : ''}>Anterior</button>
    <span>Página ${page} de ${totalPages || 1}</span>
    <button data-d='1' ${page >= totalPages ? 'disabled' : ''}>Siguiente</button>`;
  el.onclick = (e) => { if (e.target.dataset.d) onChange(page + Number(e.target.dataset.d)); };
  container.appendChild(el);
}

function tablaEmpleados(rows) {
  return `<table><tr><th>No.</th><th>Nombre</th><th>Género</th><th>Contratación</th></tr>` +
    rows.map((e) => `<tr class='click' data-emp='${e.emp_no}'><td>${e.emp_no}</td><td>${esc(e.first_name)} ${esc(e.last_name)}</td><td>${e.gender || ''}</td><td>${e.hire_date}</td></tr>`).join('') + '</table>';
}
function enlazarFilas(root) {
  root.querySelectorAll('tr[data-emp]').forEach((tr) => (tr.onclick = () => (location.hash = '#empleado/' + tr.dataset.emp)));
}

function tablaIncidencias(rows, acciones) {
  if (!rows.length) return '<p>No hay incidencias.</p>';
  return `<table><tr><th>Fecha</th><th>Empleado</th><th>Tipo</th><th>Descripción</th><th>Estatus</th>${acciones ? '<th></th>' : ''}</tr>` +
    rows.map((i) => `<tr><td>${i.fecha}</td>
      <td><a href='#empleado/${i.emp_no}'>${i.emp_no} ${esc(i.first_name)} ${esc(i.last_name)}</a></td>
      <td>${esc(i.tipo)}</td><td>${esc(i.descripcion || '')}</td><td>${badge(i.estatus)}</td>` +
      (acciones ? `<td><button data-act='edit' data-id='${i.id_incidencia}'>Editar</button>
        <button class='peligro' data-act='del' data-id='${i.id_incidencia}'>Eliminar</button></td>` : '') + '</tr>').join('') + '</table>';
}

const WMO = { 0: 'Despejado', 1: 'Mayormente despejado', 2: 'Parcialmente nublado', 3: 'Nublado', 45: 'Niebla', 48: 'Niebla',
  51: 'Llovizna', 53: 'Llovizna', 55: 'Llovizna', 61: 'Lluvia', 63: 'Lluvia', 65: 'Lluvia fuerte',
  80: 'Chubascos', 81: 'Chubascos', 82: 'Chubascos fuertes', 95: 'Tormenta' };

async function widgetClima() {
  $('#w-fecha').textContent = new Date().toLocaleDateString('es-MX', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${CIUDAD.lat}&longitude=${CIUDAD.lon}&current=temperature_2m,weather_code&timezone=auto`;
    const r = await fetch(url);
    if (!r.ok) throw new Error('Weather API');
    const { current } = await r.json();
    $('#w-temp').textContent = `${CIUDAD.nombre}: ${Math.round(current.temperature_2m)} °C · ${WMO[current.weather_code] || ''}`;
  } catch (err) {
    $('#w-temp').textContent = 'Clima no disponible';
  }
}

async function vistaDashboard() {
  const { data } = await api('/api/dashboard/resumen');
  const max = Math.max(...data.por_departamento.map((d) => d.total));
  app.innerHTML = `<h2>Dashboard</h2>
    <div class='cards'>
      <div class='card'><span>${data.total_empleados.toLocaleString()}</span>Empleados</div>
      <div class='card'><span>${data.total_incidencias}</span>Incidencias registradas</div>
      <div class='card'><span>${data.incidencias_abiertas}</span>Incidencias sin cerrar</div>
    </div>
    <h3>Empleados por departamento</h3>` +
    data.por_departamento.map((d) => `<div class='bar-row'><a href='#departamento/${d.dept_no}'>${esc(d.dept_name)}</a>
      <div class='bar'><div style='width:${(d.total / max) * 100}%'></div></div><b>${d.total.toLocaleString()}</b></div>`).join('') +
    `<h3>Incidencias recientes</h3>${tablaIncidencias(data.incidencias_recientes, false)}`;
}

async function vistaEmpleados() {
  const f = state.emp;
  const { data: deps } = await api('/api/departments');
  app.innerHTML = `<h2>Empleados</h2>
    <form id='f-emp' class='filtros'>
      <input name='q' placeholder='Nombre o No. de empleado' value='${esc(f.q)}'>
      <select name='gender'><option value=''>Género</option><option value='M'>M</option><option value='F'>F</option></select>
      <select name='dept'><option value=''>Departamento</option>${deps.map((d) => `<option value='${d.dept_no}'>${esc(d.dept_name)}</option>`).join('')}</select>
      <button>Buscar</button>
    </form>
    <div id='lista'></div>`;
  const form = $('#f-emp');
  form.gender.value = f.gender;
  form.dept.value = f.dept;
  form.onsubmit = (e) => {
    e.preventDefault();
    state.emp = { q: form.q.value.trim(), gender: form.gender.value, dept: form.dept.value, page: 1 };
    cargarEmpleados();
  };
  await cargarEmpleados();
}

async function cargarEmpleados() {
  const f = state.emp;
  const p = new URLSearchParams({ page: f.page, limit: 15 });
  ['q', 'gender', 'dept'].forEach((k) => f[k] && p.set(k, f[k]));
  const box = $('#lista');
  box.innerHTML = 'Cargando...';
  try {
    const r = await api('/api/employees?' + p);
    box.innerHTML = `<p>${r.total.toLocaleString()} resultados</p>${tablaEmpleados(r.data)}`;
    enlazarFilas(box);
    pager(box, r.page, r.totalPages, (n) => { state.emp.page = n; cargarEmpleados(); });
  } catch (err) {
    box.innerHTML = `<div class='msg error'>${esc(err.message)}</div>`;
  }
}


async function vistaEmpleado(id) {
  const [d, h, inc] = await Promise.all([
    api(`/api/employees/${id}`),
    api(`/api/employees/${id}/historial`),
    api(`/api/incidencias?emp_no=${id}`),
  ]);
  const e = d.data, sal = h.data.salarios, tit = h.data.titulos;
  const actual = sal.length ? sal[0].salary : 0;
  const inicial = sal.length ? sal[sal.length - 1].salary : 0;
  const crecimiento = inicial ? (((actual - inicial) / inicial) * 100).toFixed(1) : '0';

  app.innerHTML = `<p><a href='#empleados'>← Volver</a></p>
    <h2>${esc(e.first_name)} ${esc(e.last_name)} <small>#${e.emp_no}</small></h2>
    <div class='cards'>
      <div class='card'><span>${esc(e.dept_name || 'Sin asignar')}</span>Departamento actual</div>
      <div class='card'><span>${esc(e.title || '-')}</span>Puesto actual</div>
      <div class='card'><span>${e.salary ? dinero(e.salary) : '-'}</span>Salario actual (${crecimiento}% vs. el inicial)</div>
    </div>
    <p>Nacimiento: ${e.birth_date} · Contratación: ${e.hire_date} · Género: ${e.gender}</p>
    <h3>Historial de títulos</h3>
    <table><tr><th>Título</th><th>Desde</th><th>Hasta</th></tr>
      ${tit.map((t) => `<tr><td>${esc(t.title)}</td><td>${t.from_date}</td><td>${fechaFin(t.to_date)}</td></tr>`).join('')}</table>
    <h3>Historial de salarios</h3>
    <table><tr><th>Salario</th><th>Desde</th><th>Hasta</th><th>Variación</th></tr>
      ${sal.map((s, i) => {
        const prev = sal[i + 1];
        const v = prev ? (((s.salary - prev.salary) / prev.salary) * 100).toFixed(1) : null;
        return `<tr><td>${dinero(s.salary)}</td><td>${s.from_date}</td><td>${fechaFin(s.to_date)}</td><td>${v === null ? '-' : (v > 0 ? '+' : '') + v + '%'}</td></tr>`;
      }).join('')}</table>
    <h3>Incidencias</h3>${tablaIncidencias(inc.data, false)}
    <button id='nueva-inc'>Registrar incidencia para este empleado</button>`;
  $('#nueva-inc').onclick = () => { state.prefillEmp = e.emp_no; location.hash = '#incidencias'; };
}

async function vistaDepartamentos() {
  const { data } = await api('/api/departments');
  app.innerHTML = `<h2>Departamentos</h2>
    <table><tr><th>Código</th><th>Departamento</th><th>Jefe actual</th><th>Empleados</th></tr>` +
    data.map((d) => `<tr class='click' data-dept='${d.dept_no}'><td>${d.dept_no}</td><td>${esc(d.dept_name)}</td><td>${esc(d.jefe_actual || '-')}</td><td>${d.total_empleados.toLocaleString()}</td></tr>`).join('') + '</table>';
  app.querySelectorAll('tr[data-dept]').forEach((tr) => (tr.onclick = () => { state.depPage = 1; location.hash = '#departamento/' + tr.dataset.dept; }));
}

async function vistaDepartamento(no) {
  const r = await api(`/api/departments/${no}/employees?page=${state.depPage}&limit=15`);
  app.innerHTML = `<p><a href='#departamentos'>← Volver</a></p>
    <h2>${esc(r.departamento)}</h2><p>${r.total.toLocaleString()} empleados asignados</p>${tablaEmpleados(r.data)}`;
  enlazarFilas(app);
  pager(app, r.page, r.totalPages, (n) => { state.depPage = n; vistaDepartamento(no); });
}

async function vistaIncidencias() {
  app.innerHTML = `<h2>Incidencias RRHH</h2>
    <form id='f-inc' class='form-inc'>
      <input name='emp_no' type='number' min='1' placeholder='No. de empleado' required>
      <input name='tipo' placeholder='Tipo (Retardo, Permiso...)' maxlength='50' required>
      <input name='fecha' type='date' required>
      <select name='estatus'><option value='abierta'>abierta</option><option value='en_proceso'>en_proceso</option><option value='cerrada'>cerrada</option></select>
      <textarea name='descripcion' placeholder='Descripción' required></textarea>
      <button type='submit' id='guardar'>Registrar</button>
      <button type='button' class='sec' id='cancelar'>Limpiar</button>
    </form>
    <div id='msg'></div>
    <p>Filtrar por estatus:
      <select id='f-est'><option value=''>Todos</option><option value='abierta'>abierta</option><option value='en_proceso'>en_proceso</option><option value='cerrada'>cerrada</option></select></p>
    <div id='tabla-inc'></div>`;

  const form = $('#f-inc');
  let editId = null, cache = [];
  if (state.prefillEmp) { form.emp_no.value = state.prefillEmp; state.prefillEmp = ''; }
  $('#f-est').value = state.incEstatus;

  const aviso = (texto, tipo) => { $('#msg').innerHTML = `<div class='msg ${tipo}'>${esc(texto)}</div>`; };
  const limpiar = () => { form.reset(); editId = null; $('#guardar').textContent = 'Registrar'; };
  async function cargar() {
    const r = await api('/api/incidencias' + (state.incEstatus ? '?estatus=' + state.incEstatus : ''));
    cache = r.data;
    $('#tabla-inc').innerHTML = tablaIncidencias(cache, true);
  }

  form.onsubmit = async (ev) => {
    ev.preventDefault();
    const body = Object.fromEntries(new FormData(form));
    try {
      const r = editId ? await enviar('/api/incidencias/' + editId, 'PUT', body) : await enviar('/api/incidencias', 'POST', body);
      aviso(r.mensaje, 'ok');
      limpiar();
      await cargar();
    } catch (err) { aviso(err.message, 'error'); }
  };

  $('#tabla-inc').onclick = async (ev) => {
    const b = ev.target.closest('button');
    if (!b) return;
    const inc = cache.find((i) => i.id_incidencia == b.dataset.id);
    if (b.dataset.act === 'edit') {
      editId = inc.id_incidencia;
      ['emp_no', 'tipo', 'fecha', 'estatus', 'descripcion'].forEach((k) => (form[k].value = inc[k]));
      $('#guardar').textContent = 'Actualizar';
      form.scrollIntoView();
    } else if (confirm('¿Eliminar esta incidencia?')) {
      try {
        const r = await api('/api/incidencias/' + inc.id_incidencia, { method: 'DELETE' });
        aviso(r.mensaje, 'ok');
        await cargar();
      } catch (err) { aviso(err.message, 'error'); }
    }
  };
  $('#f-est').onchange = (e) => { state.incEstatus = e.target.value; cargar(); };
  $('#cancelar').onclick = limpiar;
  await cargar();
}

const vistas = { dashboard: vistaDashboard, empleados: vistaEmpleados, empleado: vistaEmpleado,
  departamentos: vistaDepartamentos, departamento: vistaDepartamento, incidencias: vistaIncidencias };

async function route() {
  const [nombre, param] = (location.hash.slice(1) || 'dashboard').split('/');
  document.querySelectorAll('nav a').forEach((a) => a.classList.toggle('activo', a.hash.slice(1).startsWith(nombre)));
  try {
    app.innerHTML = '<p>Cargando...</p>';
    await (vistas[nombre] || vistaDashboard)(param);
  } catch (err) {
    app.innerHTML = `<div class='msg error'>${esc(err.message)}</div>`;
  }
}
window.addEventListener('hashchange', route);
route();
widgetClima();
setInterval(widgetClima, 10 * 60 * 1000);