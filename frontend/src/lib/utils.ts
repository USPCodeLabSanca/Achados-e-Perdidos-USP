export { cn } from "cn"

export const campi: Record<string, string> = {
    "sp_butanta": "São Paulo",
    "piracicaba": "Piracicaba",
    "sao_carlos": "São Carlos",
    "pirassununga": "Pirassununga",
    "lorena": "Lorena",
    "ribeirao_preto": "Ribeirão Preto",
    "bauru": "Bauru",
}

export const selectCampi = [
    { label: "Campus", value: null },
    { label: "São Paulo", value: "sp_butanta" },
    { label: "Piracicaba", value: "piracicaba" },
    { label: "São Carlos", value: "sao_carlos" },
    { label: "Pirassununga", value: "pirassununga" },
    { label: "Lorena", value: "lorena" },
    { label: "Ribeirão Preto", value: "ribeirao_preto" },
    { label: "Bauru", value: "bauru" },
]