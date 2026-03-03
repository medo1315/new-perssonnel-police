import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
export const add = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: add.url(options),
    method: 'get',
})

add.definition = {
    methods: ["get","head"],
    url: '/add-person',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.url = (options?: RouteQueryOptions) => {
    return add.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: add.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
add.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: add.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
    const addForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: add.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
        addForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: add.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::add
 * @see app/Http/Controllers/PersonController.php:302
 * @route '/add-person'
 */
        addForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: add.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    add.form = addForm
/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/personnel',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::index
 * @see app/Http/Controllers/PersonController.php:28
 * @route '/personnel'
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
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
export const all = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})

all.definition = {
    methods: ["get","head"],
    url: '/personnel/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.url = (options?: RouteQueryOptions) => {
    return all.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
all.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: all.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
    const allForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: all.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
        allForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::all
 * @see app/Http/Controllers/PersonController.php:44
 * @route '/personnel/all'
 */
        allForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    all.form = allForm
const persons = {
    add: Object.assign(add, add),
index: Object.assign(index, index),
all: Object.assign(all, all),
}

export default persons