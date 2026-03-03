import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/vacations',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\VacationController::index
 * @see app/Http/Controllers/VacationController.php:25
 * @route '/vacations'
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
* @see \App\Http\Controllers\VacationController::store
 * @see app/Http/Controllers/VacationController.php:169
 * @route '/vacations/store'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/vacations/store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\VacationController::store
 * @see app/Http/Controllers/VacationController.php:169
 * @route '/vacations/store'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\VacationController::store
 * @see app/Http/Controllers/VacationController.php:169
 * @route '/vacations/store'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\VacationController::store
 * @see app/Http/Controllers/VacationController.php:169
 * @route '/vacations/store'
 */
    const storeForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\VacationController::store
 * @see app/Http/Controllers/VacationController.php:169
 * @route '/vacations/store'
 */
        storeForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store.url(options),
            method: 'post',
        })
    
    store.form = storeForm
const vacations = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
}

export default vacations