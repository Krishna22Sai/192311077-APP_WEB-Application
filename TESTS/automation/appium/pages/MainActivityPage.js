const BaseAppiumPage = require('./BaseAppiumPage');

class MainActivityPage extends BaseAppiumPage {
  constructor(driver) {
    super(driver);
    this.appTitle = '~app_title';
    this.startScanBtn = '~btn_start_scan';
    this.modeSelectBtn = '~btn_mode_selection';
    this.savedCapturesBtn = '~btn_saved_captures';
  }

  async clickStartScan() {
    await this.clickElement(this.startScanBtn);
  }

  async openModeSelection() {
    await this.clickElement(this.modeSelectBtn);
  }

  async openSavedCaptures() {
    await this.clickElement(this.savedCapturesBtn);
  }
}

module.exports = MainActivityPage;
