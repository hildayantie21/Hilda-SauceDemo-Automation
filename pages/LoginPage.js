
const { By, until } = require('selenium-webdriver');

class LoginPage {
    constructor(driver) {
        this.driver = driver;

        this.usernameInput = By.id('user-name');
        this.passwordInput = By.id('password');
        this.loginButton = By.id('login-button');
        this.errorMessage = By.css('[data-test="error"]');
        this.pageTitle = By.className('title');
    }

    async open() {
        await this.driver.get('https://www.saucedemo.com/');
    }

    async login(username, password) {
        await this.driver.findElement(this.usernameInput).sendKeys(username);
        await this.driver.findElement(this.passwordInput).sendKeys(password);
        await this.driver.findElement(this.loginButton).click();
    }

    async getErrorMessage() {
        await this.driver.wait(
            until.elementLocated(this.errorMessage),
            10000
        );

        return await this.driver.findElement(this.errorMessage).getText();
    }

    async getPageTitle() {
        await this.driver.wait(
            until.elementLocated(this.pageTitle),
            10000
        );

        return await this.driver.findElement(this.pageTitle).getText();
    }
}

module.exports = LoginPage;
