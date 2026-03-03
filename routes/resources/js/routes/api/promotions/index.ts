import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
export const eligible = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: eligible.url(options),
    method: 'get',
})

eligible.definition = {
    methods: ["get","head"],
    url: '/api/promotions/eligible',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
eligible.url = (options?: RouteQueryOptions) => {
    return eligible.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
eligible.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: eligible.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
eligible.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: eligible.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
    const eligibleForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: eligible.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
        eligibleForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: eligible.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PromotionController::eligible
 * @see app/Http/Controllers/PromotionController.php:69
 * @route '/api/promotions/eligible'
 */
        eligibleForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: eligible.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    eligible.form = eligibleForm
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
const promotions = {
    eligible: Object.assign(eligible, eligible),
promote: Object.assign(promote, promote),
}

export default promotions