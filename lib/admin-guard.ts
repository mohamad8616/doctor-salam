import { getSession } from "./actions";

/** Every admin server action and route starts here: no session or wrong role is refused. */
export const requireAdmin = async () => {
  const session = await getSession();
  if (!session?.session) {
    return { error: "برای انجام این کار ابتدا وارد حساب خود شوید." as const };
  }
  if (session.role !== "ADMIN") {
    return { error: "این کار فقط برای مدیران سیستم مجاز است." as const };
  }
  return { userId: session.session.user.id };
};
