export const CLAVE_ACCESIBILIDAD = "atalaya.accesibilidad.v1";
export const ESCALAS = [87.5, 100, 112.5, 125, 150];
export interface Preferencias { contraste: boolean; escala: number }
export function normalizarPreferencias(valor: unknown): Preferencias {
  const p = (valor && typeof valor === "object" ? valor : {}) as Partial<Preferencias>;
  return { contraste: p.contraste === true, escala: ESCALAS.includes(p.escala ?? 0) ? p.escala! : 100 };
}
export function cambiarEscala(actual: number, paso: number) {
  return ESCALAS[Math.max(0, Math.min(ESCALAS.length - 1, ESCALAS.indexOf(actual) + paso))];
}
export function aplicarPreferencias(p: Preferencias) {
  document.documentElement.classList.toggle("alto-contraste", p.contraste);
  document.documentElement.style.fontSize = `${p.escala}%`;
}
// Se ejecuta en la cabecera, antes de que el navegador pinte el contenido.
export const INICIO_ACCESIBILIDAD = `try{var p=JSON.parse(localStorage.getItem('${CLAVE_ACCESIBILIDAD}')||'{}');document.documentElement.classList.toggle('alto-contraste',p.contraste===true);document.documentElement.style.fontSize=(${JSON.stringify(ESCALAS)}.includes(p.escala)?p.escala:100)+'%'}catch{}`;
