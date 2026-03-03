import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\HomeController::store
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/daily-statistic',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\HomeController::store
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::store
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\HomeController::store
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\HomeController::store
 * @see app/Http/Controllers/HomeController.php:229
 * @route '/dashboard/daily-statistic'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const dailyStatistic = {
    store: Object.assign(store, store),
}

export default dailyStatistic