const {test,expect}=require('@playwright/test');

for (const size of [{width:1024,height:768},{width:1920,height:1080},{width:900,height:1200}]) {
  test(`desktop viewport remains unrotated at ${size.width} by ${size.height}`, async ({page}) => {
    await page.setViewportSize(size);
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/');
    await page.waitForFunction(()=>!!window.DuelArena && document.body.classList.contains('desktopCompactUI'));
    await expect(page.locator('iframe')).toHaveCount(0);
    const bounds=await page.locator('#battleStage').boundingBox();
    expect(bounds.x).toBe(0);expect(bounds.y).toBe(0);
    expect(bounds.width).toBe(size.width);expect(bounds.height).toBe(size.height);
    expect(await page.locator('#battleStage').evaluate(node=>getComputedStyle(node).transform)).toBe('none');
    expect(await page.evaluate(()=>window.DuelArena.camera.zoom)).toBe(1);
    await expect(page.locator('#desktopTopMenu')).toBeHidden();
    await expect(page.locator('#desktopBottomMenu')).toBeHidden();
    await expect(page.locator('#chainHistoryShell')).toBeHidden();
    await expect(page.locator('#historyArea')).toBeHidden();
    for(const id of ['desktopTopMenuToggle','desktopBottomMenuToggle']) {
      const button=page.locator('#'+id),rect=await button.boundingBox();
      expect(rect.width).toBe(44);expect(rect.height).toBe(44);
      expect(rect.x).toBeGreaterThanOrEqual(0);expect(rect.x+rect.width).toBeLessThanOrEqual(size.width);
      expect(rect.y).toBeGreaterThanOrEqual(0);expect(rect.y+rect.height).toBeLessThanOrEqual(size.height);
    }
    await page.locator('#desktopTopMenuToggle').click();
    await page.keyboard.press('Escape');
    await expect(page.locator('#desktopTopMenu')).toBeHidden();
    await expect(page.locator('#desktopTopMenuToggle')).toBeFocused();
    await page.locator('#desktopTopMenuToggle').click();
    await page.locator('#rulesBtn').click();
    await expect(page.locator('#rulesOverlay')).toBeVisible();
    await expect(page.locator('#desktopTopMenu')).toBeHidden();
    await page.locator('#rulesCloseBtn').click();
    await page.locator('#desktopTopMenuToggle').click();
    await page.locator('#settingsBtn').click();
    await expect(page.locator('#settingsOverlay')).toBeVisible();
    await page.locator('#settingsCloseBtn').click();
    expect(errors).toEqual([]);
    await page.screenshot({path:`test-results/${test.info().project.name}-desktop-${size.width}.png`});
  });
}

for(const renderer of ['WebGL','software']) {
  test(`mouse hover and clicks select the real ${renderer} card and field slot`,async({page})=>{
    if(renderer==='software')await page.addInitScript(()=>{
      const original=HTMLCanvasElement.prototype.getContext;
      HTMLCanvasElement.prototype.getContext=function(type,...args){return type==='webgl2'?null:original.call(this,type,...args);};
    });
    await page.addInitScript(()=>{let calls=0;Math.random=()=>.1+(++calls%65536)/65536000;});
    const errors=[];page.on('pageerror',error=>errors.push(error.message));
    await page.goto('/');await page.waitForFunction(()=>!!window.DuelArena);
    await page.locator('#welcome [data-start-mode="com"]').click();
    const card=page.locator('#ownHand .card.type-character').first();
    await expect(card).toBeVisible({timeout:60000});
    const name=await card.getAttribute('data-inspect-title');
    await card.hover();
    await expect(page.locator('#boardCardPreview .boardCardText strong')).toContainText(name);
    await card.click();
    await expect(page.locator('.boardLegalSlot').first()).toBeVisible();
    const polygon=page.locator('.boardLegalSlot').first(),rect=await polygon.boundingBox();
    const point={x:rect.x+rect.width/2,y:rect.y+rect.height*.6};
    expect(await page.evaluate(point=>!!document.elementFromPoint(point.x,point.y)?.closest('.boardLegalSlot'),point)).toBe(true);
    await page.mouse.click(point.x,point.y);
    await expect(page.locator('#ownBattle .slot.char')).toHaveCount(1);
    await page.locator('#ownHand .card.type-trap').first().click();
    await page.locator('.boardLegalSlot').first().click();
    await expect(page.locator('#ownTactic .slot.trap')).toHaveCount(1);
    await page.locator('#ownHand .card.type-character').first().click();
    await page.locator('#deckActions .deckCancel').click();
    await expect(page.locator('#boardCardPreview')).toBeHidden();
    expect(await page.evaluate(()=>document.body.classList.contains('touchInput'))).toBe(false);
    expect(errors).toEqual([]);
    await page.screenshot({path:`test-results/${test.info().project.name}-desktop-mouse-${renderer}.png`});
  });
}
