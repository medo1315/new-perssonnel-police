import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\ScannerController::start
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
export const start = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(options),
    method: 'post',
})

start.definition = {
    methods: ["post"],
    url: '/api/scanner/start-bridge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ScannerController::start
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
start.url = (options?: RouteQueryOptions) => {
    return start.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScannerController::start
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
start.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: start.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ScannerController::start
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
    const startForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: start.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ScannerController::start
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
        startForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: start.url(options),
            method: 'post',
        })
    
    start.form = startForm
const scanner = {
    start: Object.assign(start, start),
}

export default scanner