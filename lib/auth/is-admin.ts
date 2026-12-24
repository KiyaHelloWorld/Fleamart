export function isAdmin(
    email: string | null | undefined, 
    allowlist: string = process.env.ADMIN_EMAILS ?? ""
): boolean {
    if (!email) return false;
    const list = allowlist 
        .split(",")
        .map((e) => e.trim().toLowerCase())
        .filter(Boolean);
    return list.includes(
        email.trim().toLowerCase()
    );
}