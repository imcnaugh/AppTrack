module.exports = {
    entry: './src/js/mcp/main.js',
    devtool: 'source-map',
    module: {
        rules: [],
    },
    externals: [],
    resolve: {
        fallback: {
            path: require.resolve('path-browserify'),
        },
    },
    plugins: [],
}
