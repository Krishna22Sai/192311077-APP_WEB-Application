const { By } = require('selenium-webdriver');
const BasePage = require('./BasePage');

class CatalogPage extends BasePage {
  constructor(driver) {
    super(driver);
    this.searchBar = By.id('product-search-input');
    this.categoryFilter = By.id('category-filter-select');
    this.productCards = By.css('.product-card');
    this.viewArBtn = By.css('.view-ar-button');
  }

  async searchProduct(keyword) {
    await this.type(this.searchBar, keyword);
  }

  async filterByCategory(category) {
    await this.click(this.categoryFilter);
    await this.click(By.xpath(`//option[text()='${category}']`));
  }

  async selectFirstProductForAR() {
    await this.click(this.viewArBtn);
  }
}

module.exports = CatalogPage;
