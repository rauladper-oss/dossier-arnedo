// Revisión enviada por un turno sin identificarse. La guarda como pendiente y la manda por correo.
// Es pública a propósito: el destinatario es fijo y hay límites de tamaño y de número.
import { createClient } from "npm:@supabase/supabase-js@2";
import nodemailer from "npm:nodemailer@6";
import { Buffer } from "node:buffer";

const GMAIL = "rauladper@gmail.com";
const ORIGEN = "https://rauladper-oss.github.io";
const NADIE = "00000000-0000-0000-0000-000000000000";
const APPS: Record<string, string> = { alta: "Rioja Alta", baja: "Rioja Baja" };
const URLS: Record<string, string> = { alta: `${ORIGEN}/dossier-rioja-alta/`, baja: `${ORIGEN}/dossier-arnedo/` };
const MAXF = 40, MAXB = 900_000, MAXT = 17_000_000, HORA = 25, DIA = 100;
const CORS = { "Access-Control-Allow-Origin": ORIGEN, "Access-Control-Allow-Headers": "content-type, apikey, authorization", "Access-Control-Allow-Methods": "POST, GET, OPTIONS", "Vary": "Origin" };
const json = (o: unknown, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...CORS, "Content-Type": "application/json" } });
const limpia = (s: unknown, n = 120) => String(s ?? "").replace(/[\r\n<>\u0000-\u001f]/g, " ").trim().slice(0, n);
const num = (x: unknown) => Math.max(0, Math.min(500, Math.trunc(Number(x)) || 0));

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: CORS });
  const pass = Deno.env.get("GMAIL_APP_PASSWORD");
  if (req.method === "GET") return json({ ok: true, correo: !!pass });
  if (req.method !== "POST" || req.headers.get("origin") !== ORIGEN) return json({ error: "no permitido" }, 403);
  try {
    if (Number(req.headers.get("content-length") || 0) > MAXT + 600_000) return json({ error: "Demasiadas fotos para un solo envío" }, 413);
    const f = await req.formData();
    const m = JSON.parse(String(f.get("datos") || "{}"));
    const id = String(m.id || ""), empresa = String(m.empresa || ""), zona = String(m.zona || ""), texto = String(m.texto || "").slice(0, 30_000);
    if (!/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(id) || !/^[a-z0-9-]{2,90}$/.test(empresa) || !APPS[zona] || texto.length < 20) return json({ error: "datos incompletos" }, 400);
    const sb = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!);

    const { data: ya, error: e0 } = await sb.from("revisiones").select("id,autor,estado,resumen,fotos").eq("id", id).maybeSingle();
    if (e0) throw e0;
    if (ya && (ya.autor !== NADIE || ya.estado !== "pendiente")) return json({ error: "datos incompletos" }, 409);
    if (ya?.resumen?.correo) return json({ ok: true, correo: true, repetida: true });
    if (!ya) {
      const desde = (ms: number) => new Date(Date.now() - ms).toISOString();
      const cuenta = async (ms: number) => { const { count, error } = await sb.from("revisiones").select("id", { count: "exact", head: true }).eq("autor", NADIE).gte("creado", desde(ms)); if (error) throw error; return count || 0; };
      if (await cuenta(3600e3) >= HORA || await cuenta(864e5) >= DIA) return json({ error: "Se han enviado muchas revisiones seguidas. Prueba dentro de una hora" }, 429);
    }

    const fotos: { k: string; b: Uint8Array }[] = []; let total = 0;
    for (const [k, v] of f.entries()) {
      if (k === "datos" || !(v instanceof File)) continue;
      const b = new Uint8Array(await v.arrayBuffer()); total += b.length;
      if (fotos.length >= MAXF || total > MAXT) return json({ error: "Demasiadas fotos para un solo envío" }, 413);
      if (b.length > MAXB || b[0] !== 0xff || b[1] !== 0xd8 || !/^[a-z0-9_]{1,24}-\d{1,2}$/.test(k)) return json({ error: "foto no válida" }, 400);
      fotos.push({ k, b });
    }
    const nombre = limpia(m.nombre) || empresa, grupo = limpia(m.grupo), jefe = limpia(m.jefe);
    const resumen: Record<string, unknown> = { si: num(m.si), no: num(m.no), na: num(m.na), total: num(m.total), fecha: /^\d{4}-\d\d-\d\d$/.test(m.fecha) ? m.fecha : null, texto, nombre, zona };
    const st: Record<string, unknown> = {}, rutas: string[] = [];
    for (const { k, b } of fotos) {
      const p = `rev/turno/${id}/${k}.jpg`;
      const { error } = await sb.storage.from("privado").upload(p, b, { contentType: "image/jpeg", upsert: true });
      if (error) throw error; rutas.push(p);
    }
    for (const [k, v] of Object.entries(m.st || {}).slice(0, 200)) {
      const x = v as Record<string, unknown>;
      if (/^[a-z0-9_]{1,24}$/.test(k)) st[k] = { s: ["si", "no", "na"].includes(String(x.s)) ? x.s : undefined, d: x.d ? limpia(x.d, 500) : undefined, p: rutas.filter((r) => r.split("/").pop()!.replace(/-\d+\.jpg$/, "") === k) };
    }
    const fila = { id, empresa, grupo: grupo || jefe || null, datos: { st, mt: { dot: grupo, jefe } }, resumen, fotos: rutas, autor: NADIE, autor_email: "turno sin identificar" };
    const { error: e1 } = ya ? await sb.from("revisiones").update(fila).eq("id", id) : await sb.from("revisiones").insert(fila);
    if (e1) throw e1;
    if (!pass) return json({ ok: true, correo: false });

    try {
      const tr = nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user: GMAIL, pass } });
      await tr.sendMail({
        from: `Revisiones ${APPS[zona]} <${GMAIL}>`, to: GMAIL, subject: `Revisión ${APPS[zona]}: ${nombre}`,
        text: `Revisión hecha desde la app\n\nSitio: ${nombre}\nTurno: ${grupo || "sin anotar"}\nJefe de dotación: ${jefe || "sin anotar"}\nTiene ${resumen.si}, falta ${resumen.no}, no aplica ${resumen.na}\nFotos adjuntas: ${fotos.length}\n\nEl envío es abierto: comprueba con el turno que es suya antes de validarla.\n\n${texto}\n\nValidar en la app: ${URLS[zona]}#revisiones\n`,
        attachments: fotos.map(({ k, b }) => ({ filename: `${k}.jpg`, content: Buffer.from(b), contentType: "image/jpeg" })),
      });
    } catch (e) { console.error("correo", e); return json({ ok: true, correo: false }); }
    await sb.from("revisiones").update({ resumen: { ...resumen, correo: true } }).eq("id", id);
    return json({ ok: true, correo: true });
  } catch (e) {
    console.error(e);
    return json({ error: "No se ha podido guardar" }, 500);
  }
});
