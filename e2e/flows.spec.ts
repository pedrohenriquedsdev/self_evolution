import { readFileSync } from "node:fs";
import { expect, test, type Page } from "@playwright/test";

/** Waits for the server action triggered by `act`, so a reload cannot cancel it. */
async function saving(page: Page, act: () => Promise<unknown>) {
  const response = page.waitForResponse((r) => r.request().method() === "POST");
  await act();
  expect((await response).ok()).toBe(true);
}

async function open(page: Page, path: string) {
  await page.goto(path);
  await page.waitForLoadState("networkidle");
}

test("check-in de hoje persiste", async ({ page }) => {
  await open(page, "/");
  const habit = page.getByRole("checkbox", { name: "Marcar Meditar" });
  await saving(page, () => habit.click());
  await page.reload();
  await expect(habit).toBeChecked();
});

test("cria um hábito", async ({ page }) => {
  await open(page, "/habits?new=1");
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Título").fill("Alongar");
  await saving(page, () => dialog.getByRole("button", { name: "Salvar" }).click());
  await expect(dialog).toBeHidden();
  await open(page, "/");
  await expect(page.getByRole("checkbox", { name: "Marcar Alongar" })).toBeVisible();
});

test("cadastra um livro e a leitura marca o hábito vinculado", async ({ page }) => {
  await open(page, "/library");
  await page.getByRole("button", { name: "Novo livro" }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByLabel("Título", { exact: true }).fill("Livro de Teste");
  await dialog.getByLabel("Gênero").fill("Ensaio");
  await dialog.getByLabel("Total de páginas").fill("100");
  await saving(page, () => dialog.getByRole("button", { name: "Salvar" }).click());
  await expect(dialog).toBeHidden();

  await page.getByRole("link", { name: /Livro de Teste/ }).click();
  await page.getByRole("button", { name: "+ Atualizar Página" }).click();
  await dialog.getByLabel("Página em que parou").fill("12");
  await saving(page, () => dialog.getByRole("button", { name: "Salvar" }).click());
  await expect(dialog).toBeHidden();
  await expect(page.getByText("Página 12 de 100", { exact: true })).toBeVisible();

  await open(page, "/");
  await expect(page.getByLabel("Valor de Ler 10 páginas")).toHaveValue("12");
  await expect(page.getByRole("checkbox", { name: "Marcar Ler 10 páginas" })).toBeChecked();
});

test("exporta e importa o backup", async ({ page }) => {
  await open(page, "/backup");
  const save = async (name: string) => {
    const download = page.waitForEvent("download");
    await page.getByRole("link", { name }).click();
    return (await download).path();
  };

  const json = await save("Tudo em JSON");
  expect(readFileSync(await save("Arquivo .sqlite")).subarray(0, 15).toString()).toBe("SQLite format 3");
  expect(readFileSync(await save("Livros"), "utf8")).toContain("Livro de Teste");

  await page.getByLabel("Arquivo de backup").setInputFiles(json);
  await page.getByLabel("Digite SUBSTITUIR").fill("SUBSTITUIR");
  await page.getByRole("button", { name: "Importar e substituir tudo" }).click();
  await expect(page.getByRole("status")).toContainText("Importação concluída");

  await open(page, "/library");
  await expect(page.getByRole("link", { name: /Livro de Teste/ })).toBeVisible();
});

test("arquivo inválido não altera os dados", async ({ page }) => {
  await open(page, "/backup");
  await page.getByLabel("Arquivo de backup").setInputFiles({
    name: "ruim.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"version":1}'),
  });
  await page.getByLabel("Digite SUBSTITUIR").fill("SUBSTITUIR");
  await page.getByRole("button", { name: "Importar e substituir tudo" }).click();
  await expect(page.getByRole("alert").filter({ hasText: "não reconhecido" })).toBeVisible();
  await open(page, "/library");
  await expect(page.getByRole("link", { name: /Livro de Teste/ })).toBeVisible();
});
