import { expect, type Page } from '@playwright/test';
export async function choose(page:Page,label:string|RegExp,option:string|RegExp) {
  await page.getByRole('button',{name:label}).click();
  const dialog=page.getByRole('dialog').last();
  await dialog.getByRole('button',{name:option,exact:typeof option==='string'}).click();
  await dialog.getByRole('button',{name:'Appliquer',exact:true}).click();
  await expect(dialog).toHaveCount(0);
}
export async function adjust(page:Page,label:string|RegExp,value:string) {
  await page.getByRole('button',{name:label}).click();
  const dialog=page.getByRole('dialog').last();
  await dialog.getByRole('slider').fill(value);
  await dialog.getByRole('button',{name:'Appliquer',exact:true}).click();
  await expect(dialog).toHaveCount(0);
}
