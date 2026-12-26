export function formatCurrency(
    value: number | string | null | undefined,
    currency = "USD"
) {
    const num = Number(value ?? 0);
 
    const amount = Number.isFinite(num)
        ? Math.round(num * 100) / 100
        : 0;
 
    const hasDecimals = !Number.isInteger(amount);
 
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency,
        minimumFractionDigits: hasDecimals ? 2 : 0,
        maximumFractionDigits: 2,
    }).format(amount);
}