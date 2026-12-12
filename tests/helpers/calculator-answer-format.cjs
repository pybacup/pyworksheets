/* Exercise the full SHIFT + FORMAT chooser in historical exact/decimal regression scenarios. */
module.exports=async function answerFormat(page,requested){
const decimal=await page.locator('#result').evaluate(n=>n.classList.contains('math-decimal'));
await page.locator('[data-action=SHIFT]').tap();
await page.locator('[data-action=FORMAT]').tap();
const kind=requested||(decimal?'exact':'decimal'),choice=page.locator('[data-catalogue-action="'+kind+'"]');
if(await choice.count())await choice.click();else await page.locator('[data-action=AC]').tap();
};
