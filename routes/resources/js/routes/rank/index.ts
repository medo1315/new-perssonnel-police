import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
export const force = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: force.url(args, options),
    method: 'get',
})

force.definition = {
    methods: ["get","head"],
    url: '/rank-force/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
force.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return force.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
force.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: force.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
force.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: force.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
    const forceForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: force.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
        forceForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: force.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RankController::force
 * @see app/Http/Controllers/RankController.php:72
 * @route '/rank-force/{id}'
 */
        forceForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: force.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    force.form = forceForm
/**
* @see \App\Http\Controllers\RankController::update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
export const update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/rank-update/{id}',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RankController::update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
update.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return update.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
update.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RankController::update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
    const updateForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::update
 * @see app/Http/Controllers/RankController.php:99
 * @route '/rank-update/{id}'
 */
        updateForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, options),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\RankController::destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
export const destroy = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/rank-destroy/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\RankController::destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
destroy.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { id: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    id: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        id: args.id,
                }

    return destroy.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
destroy.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\RankController::destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
    const destroyForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroy.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::destroy
 * @see app/Http/Controllers/RankController.php:137
 * @route '/rank-destroy/{id}'
 */
        destroyForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroy.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroy.form = destroyForm
const rank = {
    force: Object.assign(force, force),
update: Object.assign(update, update),
destroy: Object.assign(destroy, destroy),
}

export default rank