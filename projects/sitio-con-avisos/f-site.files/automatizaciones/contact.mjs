export default async (event, ctx) => {
  await ctx.step("notify", () => ctx.emailAccount({ subject: "Nuevo contacto", text: String(event.data.data?.mensaje ?? "") }));
};
