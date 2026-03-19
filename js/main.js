let datos = [];
let coreMetrics = { extOEE: 0, coatOEE: 0, dosOEE: 0 };

function calcularOEE(real, objetivo) {
    return objetivo > 0 ? (real / objetivo * 100) : (real > 0 ? 100 : 0);
}

function updateOEEVisual(index, oee, isCoater = false) {
    const circle = document.getElementById(isCoater ? `coater_path_${index}` : `oee_path_${index}`);
    const text = document.getElementById(isCoater ? `coater_text_${index}` : `oee_val_${index}`);
    if (!circle) return;
    let circumference = 188.5;
    let offset = circumference - (Math.min(oee, 100) / 100) * circumference;
    circle.style.strokeDashoffset = offset; text.innerText = oee.toFixed(1) + "%";
    circle.classList.remove('full-power-reactor', 'critical-reactor'); text.style.color = "var(--text)";

    if (oee <= 0) { circle.classList.add('critical-reactor'); text.style.color = "var(--danger)"; }
    else if (oee >= 100) { circle.classList.add('full-power-reactor'); text.style.color = "var(--neon-green)"; }
    else if (oee >= 85) { circle.style.stroke = "var(--accent)"; text.style.color = "var(--accent)"; }
    else { circle.style.stroke = "var(--warning)"; text.style.color = "var(--warning)"; }
}

function updateSecurityStatus() {
    const positives = ['k_troja', 'k_tamari', 'k_opl'];
    const negatives = ['k_inci', 'k_acci'];
    positives.forEach(id => {
        const el = document.getElementById(id); const v = parseInt(el.value) || 0;
        if (!el) return;
        el.classList.remove('alert-green', 'alert-red'); if (v >= 1) el.classList.add('alert-green'); else el.classList.add('alert-red');
    });
    negatives.forEach(id => {
        const el = document.getElementById(id); const v = parseInt(el.value) || 0;
        if (!el) return;
        el.classList.remove('alert-green', 'alert-red'); if (v === 0) el.classList.add('alert-green'); else el.classList.add('alert-red');
    });
    save();
}

function updateJumboColor(el) {
    if (!el) return;
    const v = parseInt(el.value) || 0;
    el.classList.remove('alert-green', 'alert-red'); el.style.borderColor = ""; el.style.color = "";
    if (v <= 1) { el.classList.add('alert-green'); } else if (v === 2) { el.style.borderColor = "var(--accent)"; el.style.color = "var(--accent)"; } else { el.classList.add('alert-red'); }
    save();
}

function updateTolvaVisual(id, valor) {
    const v = parseFloat(valor) || 0; const fill = document.getElementById(`fill_${id}`);
    if (!fill) return;
    document.getElementById(`val_${id}`).innerText = v + " T";
    fill.classList.remove('full-power-bar', 'critical-bar'); fill.style.background = ""; fill.style.width = Math.min((v / 20) * 100, 100) + "%";
    if (v <= 0) fill.classList.add('critical-bar');
    else if (v <= 4) fill.style.background = "var(--danger)";
    else if (v <= 8) fill.style.background = "var(--warning)";
    else if (v <= 19) fill.style.background = "var(--accent)";
    else fill.classList.add('full-power-bar');
    save();
}

function updateValue(index, field, value) {
    if (!datos[index]) return;
    datos[index][field] = parseFloat(value) || 0;
    const l = datos[index], hrs = parseFloat(document.getElementById('f_hrs').value) || 0;
    const pgm = l.paros ? l.paros.filter(p => p.cat === 'PGM').reduce((a, b) => a + b.min, 0) : 0;
    const objRaw = Math.max(0, (hrs - (pgm / 60)) * l.cad), objA = Math.max(l.realExt, objRaw);

    updateOEEVisual(index, calcularOEE(l.realExt, objA));
    const objLabel = document.getElementById(`obj_${index}`);
    if (objLabel) objLabel.innerText = `OBJ: ${objA.toFixed(1)} T`;
    if (l.coater) updateOEEVisual(index, calcularOEE(l.realCoat, objA), true);
    syncTotales();
}

function syncTotales() {
    let tE = 0, oE = 0, tC = 0, oC = 0, tD = 0, oD = 0;
    const hrs = parseFloat(document.getElementById('f_hrs').value) || 0;

    datos.forEach(l => {
        const pgm = l.paros ? l.paros.filter(p => p.cat === 'PGM').reduce((a, b) => a + b.min, 0) : 0;
        const objRaw = Math.max(0, (hrs - (pgm / 60)) * l.cad), objA = Math.max(l.realExt, objRaw);
        if (l.id.startsWith('L')) { tE += l.realExt; oE += objA; if (l.coater) { tC += l.realCoat; oC += objA; } }
        else { tD += l.realExt; oD += objA; }
    });

    coreMetrics.extOEE = calcularOEE(tE, oE);
    coreMetrics.coatOEE = calcularOEE(tC, oC);
    coreMetrics.dosOEE = calcularOEE(tD, oD);

    const getColor = (o) => o >= 100 ? 'var(--neon-green)' : (o >= 85 ? 'var(--accent)' : 'var(--danger)');
    const resCore = document.getElementById('resumen_core');
    if (resCore) {
        resCore.innerHTML = `
        <div class="core-stat-block"><div class="core-stat-label">EXTRUIDO</div><div class="core-stat-val">${tE.toFixed(1)}T</div><div class="core-stat-oee" style="color:${getColor(coreMetrics.extOEE)}">${coreMetrics.extOEE.toFixed(1)}%</div></div>
        <div class="core-stat-block"><div class="core-stat-label">COATER</div><div class="core-stat-val">${tC.toFixed(1)}T</div><div class="core-stat-oee" style="color:${getColor(coreMetrics.coatOEE)}">${coreMetrics.coatOEE.toFixed(1)}%</div></div>
        <div class="core-stat-block"><div class="core-stat-label">DOSIF.</div><div class="core-stat-val">${tD.toFixed(1)}T</div><div class="core-stat-oee" style="color:${getColor(coreMetrics.dosOEE)}">${coreMetrics.dosOEE.toFixed(1)}%</div></div>`;
    }
    save();
}

function toggleEdit(i) {
    const d = document.getElementById(`edit_zone_${i}`);
    d.innerHTML = d.innerHTML === "" ? `<div style="display:flex; gap:5px; margin-top:5px"><select id="p_cat_${i}" style="width:30%; font-size:10px; padding:2px"><option>MEC</option><option>ELE</option><option>OPE</option><option>PGM</option><option>QUA</option></select><input type="number" id="p_min_${i}" placeholder="Min" style="width:25%; font-size:10px; padding:2px"><input type="text" id="p_desc_${i}" placeholder="Falla" style="width:30%; font-size:10px; padding:2px"><button style="width:15%; font-size:10px; padding:2px" onclick="addParo(${i})">✔️</button></div>` : "";
}

function addParo(i) {
    const c = document.getElementById(`p_cat_${i}`).value, m = parseInt(document.getElementById(`p_min_${i}`).value), d = document.getElementById(`p_desc_${i}`).value;
    if (!m) return;
    if (!datos[i].paros) datos[i].paros = [];
    datos[i].paros.push({ cat: c, min: m, desc: d });
    document.getElementById(`edit_zone_${i}`).innerHTML = "";
    renderParos(i); updateValue(i, 'realExt', datos[i].realExt);
}

function delParo(i, pi) {
    datos[i].paros.splice(pi, 1);
    renderParos(i); updateValue(i, 'realExt', datos[i].realExt);
}

function renderParos(i) {
    const c = document.getElementById(`paros_list_${i}`);
    c.innerHTML = (datos[i].paros || []).map((p, pi) => `<div style="display:flex; justify-content:space-between; color:#aaa;"><span>[${p.cat}] ${p.min}m: ${p.desc}</span><span style="color:var(--danger); cursor:pointer" onclick="delParo(${i},${pi})">❌</span></div>`).join('');
}

function renderInitial() {
    const container = document.getElementById('app');
    if (!container) return;
    container.innerHTML = '';
    datos.forEach((l, i) => {
        const card = document.createElement('div');
        card.className = 'card';
        let opHtml = (l.id === 'D2' || l.id === 'D3')
            ? `<input type="text" style="width:40%; background:#000; color:#444;" value="${datos[3].op || ''}" disabled>`
            : `<input type="text" placeholder="Op" list="lista_operadores" style="width:40%" value="${l.op || ''}" oninput="datos[${i}].op=this.value; if(i===3){datos[4].op=this.value; datos[5].op=this.value; renderInitial();} save();">`;

        card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:5px;">
            <strong>${l.n}</strong>
            ${opHtml}
        </div>
        <div style="display:flex; align-items:center; gap:10px;">
            <div class="oee-wrapper">
                <svg class="oee-svg"><circle class="oee-bg" cx="32.5" cy="32.5" r="30"></circle><circle id="oee_path_${i}" class="oee-progress" cx="32.5" cy="32.5" r="30"></circle></svg>
                <div id="oee_val_${i}" class="oee-text">--%</div>
            </div>
            <div style="flex-grow:1; display:grid; grid-template-columns: 1fr 1fr; gap:5px;">
                <div><small>REAL (T)</small><input type="number" value="${l.realExt}" oninput="updateValue(${i}, 'realExt', this.value)"></div>
                <div style="text-align:right;"><small id="obj_${i}">OBJ: --</small><br><small>CAD (T/h)</small><input type="number" value="${l.cad}" oninput="updateValue(${i}, 'cad', this.value)"></div>
            </div>
        </div>
        ${l.coater ? `<div style="display:flex; align-items:center; gap:10px; margin-top:5px; padding-top:5px; border-top:1px solid #222"><div class="oee-wrapper"><svg class="oee-svg"><circle class="oee-bg" cx="32.5" cy="32.5" r="30"></circle><circle id="coater_path_${i}" class="oee-progress" cx="32.5" cy="32.5" r="30"></circle></svg><div id="coater_text_${i}" class="oee-text" style="font-size:10px">--%</div></div><div style="flex-grow:1"><small>COATER (T)</small><input type="number" value="${l.realCoat}" oninput="updateValue(${i}, 'realCoat', this.value)"></div></div>` : ''}
        <button class="btn" style="width:100%; margin-top:8px; font-size:10px; background:#1a1a1a; color:#777; padding:4px" onclick="toggleEdit(${i})">+ EVENTO</button>
        <div id="edit_zone_${i}"></div>
        <div id="paros_list_${i}" style="font-size:10px; margin-top:5px"></div>`;
        container.appendChild(card);
        updateValue(i, 'realExt', l.realExt);
        renderParos(i);
    });
}

function copiarWhatsApp() {
    const fechaInput = document.getElementById('f_fecha');
    const fecha = (fechaInput && fechaInput.value) ? fechaInput.value.split('-').reverse().join('/') : '--/--/----';
    const turno = document.getElementById('f_turno') ? document.getElementById('f_turno').value : '-';
    const hrs = parseFloat(document.getElementById('f_hrs') ? document.getElementById('f_hrs').value : 12) || 0;

    let t = `*Reporte Turno ${turno} - ${fecha}*\n*--------------------------------*\n\n`;

    datos.forEach(l => {
        const pgm = l.paros ? l.paros.filter(p => p.cat === 'PGM').reduce((a, b) => a + b.min, 0) : 0;
        const objRaw = Math.max(0, (hrs - (pgm / 60)) * l.cad), objA = Math.max(l.realExt, objRaw);
        const oee = calcularOEE(l.realExt, objA);
        t += `*${l.n.toUpperCase()}*\nProd: ${l.realExt} T (${oee.toFixed(1)}%)\nObjetivo: ${objA.toFixed(1)} T\n`;
        if (l.paros && l.paros.length > 0) {
            l.paros.forEach(p => { t += ` > ${p.min}m: ${p.desc} ⚙️\n`; });
        }
        t += `\n`;
    });

    t += `*TOTAL EXTRUIDO:* ${coreMetrics.extOEE.toFixed(1)}%\n*TOTAL COATER:* ${coreMetrics.coatOEE.toFixed(1)}%\n*TOTAL DOSIF:* ${coreMetrics.dosOEE.toFixed(1)}%\n\n`;

    // --- MÓDULO DE TOLVAS Y PREMEZCLAS (AHORA CONECTADO) ---
    const chk_pre = document.getElementById('chk_pre'); // El ID de tu checkbox
    if (chk_pre && chk_pre.checked) {
        const inputPre = document.getElementById('f_pre');
        const premezclas = inputPre ? inputPre.value.trim() : "";

        if (premezclas !== "") {
            t += `*PREMEZCLAS:*\n${premezclas}\n\n`;
        }

        t += `*TOLVAS PULMÓN:*\n`;
        if (typeof idsTolvas !== 'undefined') {
            idsTolvas.forEach(id => {
                const inputTolva = document.getElementById(`t_${id}`);
                const val = inputTolva && inputTolva.value ? inputTolva.value : "0";
                t += `T${id}: ${val} T\n`;
            });
        }
        t += `\n`;
    }
    // --------------------------------------------------------

    navigator.clipboard.writeText(t).then(() => { alert("Reporte copiado! miau 🦉"); });
}

function prepararPDF() {
    const fecha = document.getElementById('f_fecha').value.split('-').reverse().join('/');
    document.getElementById('p_fecha').innerText = fecha;
    document.getElementById('p_turno').innerText = document.getElementById('f_turno').value;
    const iluoA = document.getElementById('h_iluoa').value;
    const iluoB = document.getElementById('h_iluob').value;
    document.getElementById('p_iluob_n').innerText = `${iluoA} / ${iluoB}`;

    let sumaTonProd = 0, sumaObjTotal = 0, sumaJumbos = 0;
    const hrs = parseFloat(document.getElementById('f_hrs').value) || 0;

    [0, 1, 2].forEach(i => {
        const l = datos[i];
        const pgm = l.paros ? l.paros.filter(p => p.cat === 'PGM').reduce((a, b) => a + b.min, 0) : 0;
        const objRaw = Math.max(0, (hrs - (pgm / 60)) * l.cad), objA = Math.max(l.realExt, objRaw);
        const oee = calcularOEE(l.realExt, objA);
        const jumbos = parseFloat(document.getElementById(`j_l${i + 1}`).value) || 0;

        document.getElementById(`p_ton_l${i + 1}`).innerText = l.realExt.toFixed(1);
        document.getElementById(`p_oee_l${i + 1}`).innerText = oee.toFixed(1) + "%";
        document.getElementById(`p_j_l${i + 1}`).innerText = jumbos;
        document.getElementById(`p_op_l${i + 1}`).innerText = l.op || "-";
        document.getElementById(`p_num_l${i + 1}`).innerText = l.paros ? l.paros.length : 0;
        document.getElementById(`p_min_l${i + 1}`).innerText = l.paros ? l.paros.reduce((a, b) => a + b.min, 0) : 0;
        document.getElementById(`p_e_ope_l${i + 1}`).innerText = l.paros ? l.paros.filter(p => p.cat === 'OPE').length : 0;
        document.getElementById(`p_e_mec_l${i + 1}`).innerText = l.paros ? l.paros.filter(p => p.cat === 'MEC').length : 0;
        document.getElementById(`p_e_qua_l${i + 1}`).innerText = l.paros ? l.paros.filter(p => p.cat === 'QUA').length : 0;

        sumaTonProd += l.realExt; sumaObjTotal += objA; sumaJumbos += jumbos;
    });

    document.getElementById('p_ton_total').innerText = sumaTonProd.toFixed(1);
    document.getElementById('p_obj_85').innerText = (sumaObjTotal * 0.85).toFixed(1);
    document.getElementById('p_oee_total').innerText = calcularOEE(sumaTonProd, sumaObjTotal).toFixed(1) + "%";
    document.getElementById('p_j_total').innerText = sumaJumbos;

    const kpis = { 'k_acci': 'p_s_acci', 'k_inci': 'p_s_inci', 'k_tamari': 'p_s_ama', 'k_troja': 'p_s_roja', 'k_opl': 'p_s_opl' };
    for (let id in kpis) document.getElementById(kpis[id]).innerText = document.getElementById(id).value;

    document.getElementById('p_firma_iluo').innerText = iluoA;
    document.getElementById('p_firma_sup').innerText = document.getElementById('h_sup').value;

    window.print();
    save();

}
window.onload = () => {
    const f = document.getElementById('f_fecha'); if (f) f.valueAsDate = new Date();
    let th = "";
    if (typeof idsTolvas !== 'undefined') {
        idsTolvas.forEach(id => {
            th += `<div><small>T${id}</small><b id="val_${id}" style="font-size:10px; float:right;">0T</b><div class="energy-bar-bg"><div id="fill_${id}" class="energy-fill"></div></div><input type="number" id="t_${id}" placeholder="Ton" style="margin-top:2px; padding:3px; font-size:12px;" oninput="updateTolvaVisual('${id}', this.value)"></div>`;
        });
        const tolHud = document.getElementById('tolvas_hud'); if (tolHud) tolHud.innerHTML = th;
    }
    load();
    renderInitial();
    actualizarDatalist();
    initCanvas();
    initBg();
    if ('serviceWorker' in navigator) {
        navigator.serviceWorker.register('./sw.js').then(() => console.log("SW Activo")).catch(e => console.log(e));
    }
};

function actualizarDatalist() {
    const listMotivos = document.getElementById('lista_motivos_aprendidos');
    if (listMotivos) {
        const motivos = JSON.parse(localStorage.getItem('stark_diccionario')) || ["LIMPIEZA GENERAL", "AJUSTE DE SENSOR"];
        listMotivos.innerHTML = motivos.map(m => `<option value="${m}">`).join('');
    }
    const listSup = document.getElementById('lista_supervisores');
    if (listSup) {
        const sups = JSON.parse(localStorage.getItem('stark_sups')) || ["SUPERVISOR A", "SUPERVISOR B"];
        listSup.innerHTML = sups.map(s => `<option value="${s}">`).join('');
    }
    const listOps = document.getElementById('lista_operadores');
    if (listOps) {
        const ops = JSON.parse(localStorage.getItem('stark_ops')) || ["OPERADOR L1", "OPERADOR L2"];
        listOps.innerHTML = ops.map(o => `<option value="${o}">`).join('');
    }
}