module.exports = {
    default: {
        import: ['step-definitions/**/*.ts', 'support/**/*.ts'],
        loader: ['ts-node/esm'],
        format: [
            'progress-bar',
            'html:reports/cucumber-report.html',
            'allure-cucumberjs/reporter',
        ],
        formatOptions: {
            resultsDir: 'allure-results',
        },
        publishQuiet: true,
    },
};