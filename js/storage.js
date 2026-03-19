function save() {
    // 1. Guardar datos de producción
    localStorage.setItem('stark_v52_datos', JSON.stringify(datos));

    // 2. Guardar estado de las tolvas
    const tol = {};
    if (typeof idsTolvas !== 'undefined') {
        idsTolvas.forEach(id => {
            const el = document.getElementById(`t_${id}`);
            if (el) tol[id] = el.value;
        });
        localStorage.setItem('stark_v52_tolvas', JSON.stringify(tol));
    }

    // 3. Guardar Encabezado y Seguridad (Memoria de nombres)
    const h = {
        sup: document.getElementById('h_sup').value,
        opA: document.getElementById('h_iluoa').value,
        opB: document.getElementById('h_iluob').value,
        t: document.getElementById('f_turno').value,
        hrs: document.getElementById('f_hrs').value,
        pre: document.getElementById('f_pre').value,
        tr: document.getElementById('k_troja').value,
        ta: document.getElementById('k_tamari').value,
        to: document.getElementById('k_opl').value,
        ti: document.getElementById('k_inci').value,
        tac: document.getElementById('k_acci').value,
        j1: document.getElementById('j_l1').value,
        j2: document.getElementById('j_l2').value,
        j3: document.getElementById('j_l3').value
    };
    localStorage.setItem('stark_v52_header', JSON.stringify(h));

    // EXTRA: Guardar nombres nuevos en el diccionario para las sugerencias
    aprenderNombres(h.sup, h.opA, h.opB);
}

function aprenderNombres(sup, opA, opB) {
    if (sup) {
        let s = JSON.parse(localStorage.getItem('stark_sups')) || [];
        if (!s.includes(sup.toUpperCase())) { s.push(sup.toUpperCase()); localStorage.setItem('stark_sups', JSON.stringify(s)); }
    }
    if (opA || opB) {
        let o = JSON.parse(localStorage.getItem('stark_ops')) || [];
        [opA, opB].forEach(nombre => {
            if (nombre && !o.includes(nombre.toUpperCase())) o.push(nombre.toUpperCase());
        });
        localStorage.setItem('stark_ops', JSON.stringify(o));
    }
    // Refrescar las listas visuales
    if (typeof actualizarDatalist === 'function') actualizarDatalist();
}

function load() {
    const sd = localStorage.getItem('stark_v52_datos');
    const sh = localStorage.getItem('stark_v52_header');
    const st = localStorage.getItem('stark_v52_tolvas');

    if (sd) datos = JSON.parse(sd);

    if (sh) {
        const h = JSON.parse(sh);
        if (document.getElementById('h_sup')) document.getElementById('h_sup').value = h.sup || "";
        if (document.getElementById('h_iluoa')) document.getElementById('h_iluoa').value = h.opA || "";
        if (document.getElementById('h_iluob')) document.getElementById('h_iluob').value = h.opB || "";
        if (document.getElementById('f_turno')) document.getElementById('f_turno').value = h.t || "1 A";
        if (document.getElementById('f_hrs')) document.getElementById('f_hrs').value = h.hrs || "12";
        if (document.getElementById('f_pre')) document.getElementById('f_pre').value = h.pre || "";

        // Cargar Seguridad
        document.getElementById('k_troja').value = h.tr || 0;
        document.getElementById('k_tamari').value = h.ta || 0;
        document.getElementById('k_opl').value = h.to || 0;
        document.getElementById('k_inci').value = h.ti || 0;
        document.getElementById('k_acci').value = h.tac || 0;

        // Cargar Jumbos
        document.getElementById('j_l1').value = h.j1 || 0;
        document.getElementById('j_l2').value = h.j2 || 0;
        document.getElementById('j_l3').value = h.j3 || 0;

        // Disparar actualizaciones visuales
        if (typeof updateSecurityStatus === 'function') updateSecurityStatus();
        if (typeof syncTotales === 'function') syncTotales();
    }

    if (st && typeof idsTolvas !== 'undefined') {
        const tol = JSON.parse(st);
        idsTolvas.forEach(id => {
            const el = document.getElementById(`t_${id}`);
            if (el && tol[id]) {
                el.value = tol[id];
                if (typeof updateTolvaVisual === 'function') updateTolvaVisual(id, tol[id]);
            }
        });
    }
}