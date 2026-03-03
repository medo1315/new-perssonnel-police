import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/secret-monitoring',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\SecretMonitoringController::index
 * @see app/Http/Controllers/SecretMonitoringController.php:27
 * @route '/secret-monitoring'
 */
        indexForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    index.form = indexForm
/**
* @see \App\Http\Controllers\SecretMonitoringController::store
 * @see app/Http/Controllers/SecretMonitoringController.php:77
 * @route '/secret-monitoring/store'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/secret-monitoring/store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\SecretMonitoringController::store
 * @see app/Http/Controllers/SecretMonitoringController.php:77
 * @route '/secret-monitoring/store'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\SecretMonitoringController::store
 * @see app/Http/Controllers/SecretMonitoringController.php:77
 * @route '/secret-monitoring/store'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\SecretMonitoringController::store
 * @see app/Http/Controllers/SecretMonitoringController.php:77
 * @route '/secret-monitoring/store'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\SecretMonitoringController::store
 * @see app/Http/Controllers/SecretMonitoringController.php:77
 * @route '/secret-monitoring/store'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const secretMonitoring = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
}

export default secretMonitoring