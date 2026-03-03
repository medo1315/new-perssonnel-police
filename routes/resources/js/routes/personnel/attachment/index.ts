import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
export const content = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: content.url(args, options),
    method: 'get',
})

content.definition = {
    methods: ["get","head"],
    url: '/personnel/attachment/{id}/content',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
content.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return content.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
content.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: content.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
content.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: content.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
    const contentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: content.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
        contentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: content.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonController::content
 * @see app/Http/Controllers/PersonController.php:1075
 * @route '/personnel/attachment/{id}/content'
 */
        contentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: content.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    content.form = contentForm
const attachment = {
    content: Object.assign(content, content),
}

export default attachment