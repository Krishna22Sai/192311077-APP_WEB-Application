class BaseAppiumPage {
  constructor(driver) {
    this.driver = driver;
  }

  async findElement(selector) {
    return await this.driver.$(selector);
  }

  async clickElement(selector) {
    const el = await this.findElement(selector);
    await el.click();
  }

  async setValue(selector, value) {
    const el = await this.findElement(selector);
    await el.setValue(value);
  }

  async getText(selector) {
    const el = await this.findElement(selector);
    return await el.getText();
  }

  async isDisplayed(selector) {
    try {
      const el = await this.findElement(selector);
      return await el.isDisplayed();
    } catch (e) {
      return false;
    }
  }
}

module.exports = BaseAppiumPage;
