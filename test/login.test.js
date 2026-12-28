

const { Builder } = require('selenium-webdriver');
const { expect } = require('chai');
const LoginPage = require('../pages/LoginPage');
const assertVisual = require('../utils/visualRegression');

describe('SauceDemo Login Automation', function () {

    let driver;
    let loginPage;

    beforeEach(async function () {
        driver = await new Builder().forBrowser('chrome').build();

        await driver.manage().window().setRect({
            width: 1365,
            height: 768,
            x: 0,
            y: 0
        });

        loginPage = new LoginPage(driver);
        await loginPage.open();
    });

    afterEach(async function () {
        if (driver) {
            await driver.quit();
            driver = null;
        }
    });

    // TC-01: Positive Login
    it('TC-01 - Login success with valid credentials', async function () {
        await loginPage.login('standard_user', 'secret_sauce');

        const title = await loginPage.getPageTitle();

        await assertVisual(driver, 'TC-01');

        expect(title).to.equal('Products');
    });

    // TC-02: Invalid Username
    it('TC-02 - Login failed with invalid username', async function () {
        await loginPage.login('invalid_user', 'secret_sauce');

        const error = await loginPage.getErrorMessage();

        await assertVisual(driver, 'TC-02');

        expect(error).to.include(
            'Username and password do not match'
        );
    });

    // TC-03: Wrong Password
    it('TC-03 - Login failed with wrong password', async function () {
        await loginPage.login('standard_user', 'wrong_password');

        const error = await loginPage.getErrorMessage();

        await assertVisual(driver, 'TC-03');

        expect(error).to.include(
            'Username and password do not match'
        );
    });

    // TC-04: Locked Out User
    it('TC-04 - Login failed with locked out user', async function () {
        await loginPage.login('locked_out_user', 'secret_sauce');

        const error = await loginPage.getErrorMessage();

        await assertVisual(driver, 'TC-04');

        expect(error).to.include(
            'Sorry, this user has been locked out'
        );
    });

});
