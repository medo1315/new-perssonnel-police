import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
export const fields = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fields.url(args, options),
    method: 'get',
})

fields.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/fields',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
fields.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return fields.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
fields.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: fields.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
fields.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: fields.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
    const fieldsForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: fields.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
        fieldsForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fields.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::fields
 * @see app/Http/Controllers/LedgersController.php:699
 * @route '/api/ledgers/{id}/export/fields'
 */
        fieldsForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: fields.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    fields.form = fieldsForm
/**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
export const entries = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: entries.url(args, options),
    method: 'get',
})

entries.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/entries',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
entries.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return entries.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
entries.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: entries.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
entries.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: entries.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
    const entriesForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: entries.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
        entriesForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: entries.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::entries
 * @see app/Http/Controllers/LedgersController.php:730
 * @route '/api/ledgers/{id}/export/entries'
 */
        entriesForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: entries.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    entries.form = entriesForm
/**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
export const download = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})

download.definition = {
    methods: ["get","head"],
    url: '/api/ledgers/{id}/export/download',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
download.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return download.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
download.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: download.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
download.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: download.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
    const downloadForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: download.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
        downloadForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::download
 * @see app/Http/Controllers/LedgersController.php:769
 * @route '/api/ledgers/{id}/export/download'
 */
        downloadForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: download.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    download.form = downloadForm
/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
export const all = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})

all.definition = {
    methods: ["get","head"],
    url: '/api/ledgers-export/all',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
all.url = (options?: RouteQueryOptions) => {
    return all.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
all.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: all.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
all.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: all.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
    const allForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: all.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
 */
        allForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: all.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\LedgersController::all
 * @see app/Http/Controllers/LedgersController.php:828
 * @route '/api/ledgers-export/all'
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
const exportMethod = {
    fields: Object.assign(fields, fields),
entries: Object.assign(entries, entries),
download: Object.assign(download, download),
all: Object.assign(all, all),
}

export default exportMethod