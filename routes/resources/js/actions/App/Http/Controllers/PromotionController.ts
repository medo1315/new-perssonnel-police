import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/promotions',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PromotionController::index
 * @see app/Http/Controllers/PromotionController.php:23
 * @route '/promotions'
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
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
export const getEligible = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEligible.url(options),
    method: 'get',
})

getEligible.definition = {
    methods: ["get","head"],
    url: '/api/promotions/eligible',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
getEligible.url = (options?: RouteQueryOptions) => {
    return getEligible.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
getEligible.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: getEligible.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
getEligible.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: getEligible.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
    const getEligibleForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: getEligible.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
        getEligibleForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEligible.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PromotionController::getEligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
        getEligibleForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: getEligible.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    getEligible.form = getEligibleForm
/**
* @see \App\Http\Controllers\PromotionController::promote
 * @see app/Http/Controllers/PromotionController.php:284
 * @route '/api/promotions/promote'
 */
export const promote = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promote.url(options),
    method: 'post',
})

promote.definition = {
    methods: ["post"],
    url: '/api/promotions/promote',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\PromotionController::promote
 * @see app/Http/Controllers/PromotionController.php:284
 * @route '/api/promotions/promote'
 */
promote.url = (options?: RouteQueryOptions) => {
    return promote.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PromotionController::promote
 * @see app/Http/Controllers/PromotionController.php:284
 * @route '/api/promotions/promote'
 */
promote.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: promote.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\PromotionController::promote
 * @see app/Http/Controllers/PromotionController.php:284
 * @route '/api/promotions/promote'
 */
    const promoteForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: promote.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\PromotionController::promote
 * @see app/Http/Controllers/PromotionController.php:284
 * @route '/api/promotions/promote'
 */
        promoteForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: promote.url(options),
            method: 'post',
        })
    
    promote.form = promoteForm
const PromotionController = { index, getEligible, promote }

export default PromotionController