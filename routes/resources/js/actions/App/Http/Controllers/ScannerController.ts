import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\ScannerController::startBridge
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
export const startBridge = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: startBridge.url(options),
    method: 'post',
})

startBridge.definition = {
    methods: ["post"],
    url: '/api/scanner/start-bridge',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\ScannerController::startBridge
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
startBridge.url = (options?: RouteQueryOptions) => {
    return startBridge.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\ScannerController::startBridge
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
startBridge.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: startBridge.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\ScannerController::startBridge
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
    const startBridgeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: startBridge.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\ScannerController::startBridge
 * @see app/Http/Controllers/ScannerController.php:10
 * @route '/api/scanner/start-bridge'
 */
        startBridgeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: startBridge.url(options),
            method: 'post',
        })
    
    startBridge.form = startBridgeForm
const ScannerController = { startBridge }

export default ScannerController