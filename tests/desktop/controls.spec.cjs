const {test,expect}=require('@playwright/test');

test('both corner menus preserve the original controls during COM spectator playback', async ({ page }) => {
  await page.goto('/');
  await page.waitForFunction(() => !!window.DuelArena);
  await page.locator('#desktopTopMenuToggle').click();
  for (const id of ['cardCatalogBtn', 'rulesBtn', 'comStartBtn', 'autoStartBtn', 'settingsBtn', 'undoBtn', 'redoBtn']) {
    await expect(page.locator(`#desktopTopMenu #${id}`)).toBeVisible();
  }
  await page.locator('#autoStartBtn').click();
  await expect(page.locator('#desktopTopMenu')).toBeHidden();
  await expect(page.locator('#gameStartOverlay')).toBeHidden({ timeout: 60000 });
  // Let a real COM move enter the history before testing undo/redo. Undoing
  // the start itself correctly returns to the original welcome screen.
  await expect(page.locator('#oppBattle .slot.char, #ownBattle .slot.char').first()).toBeAttached({ timeout: 60000 });
  await page.locator('#desktopTopMenuToggle').click();
  await page.locator('#autoPauseBtn').click();
  await expect(page.locator('#desktopTopMenu')).toBeHidden();
  await page.locator('#desktopTopMenuToggle').click();
  await expect(page.locator('#autoPauseBtn')).toHaveText('▶ 再生');
  await page.locator('#undoBtn').click();
  await page.locator('#desktopTopMenuToggle').click();
  await expect(page.locator('#autoPauseBtn')).toHaveText('▶ 再生');
  await page.locator('#redoBtn').click();
  await page.locator('#desktopBottomMenuToggle').click();
  await expect(page.locator('#desktopTopMenu')).toBeHidden();
  await expect(page.locator('#desktopBottomMenu')).toBeVisible();
  await page.locator('#desktopBottomMenu button[aria-controls="controls"]').click();
  await expect(page.locator('#desktopBottomMenu')).toBeHidden();
  await expect(page.locator('#controls')).toBeVisible();
  await page.locator('#desktopBottomMenuToggle').click();
  await page.locator('#desktopBottomMenu button[aria-controls="historyArea"]').click();
  await expect(page.locator('#historyArea')).toBeVisible();
  await page.locator('#desktopBottomMenuToggle').click();
  await page.locator('#chainToggleBtn').click();
  await expect(page.locator('#chainHistoryShell')).toBeVisible();
  await page.locator('#desktopBottomMenuToggle').click();
  await page.locator('#chainToggleBtn').click();
  await expect(page.locator('#chainHistoryShell')).toBeHidden();
  await expect(page.locator('#phaseBanner')).toBeHidden();
  await page.screenshot({ path: `test-results/${test.info().project.name}-desktop-spectator-compact.png` });
});
