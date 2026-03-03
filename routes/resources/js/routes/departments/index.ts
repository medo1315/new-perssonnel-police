import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/departments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
    const indexForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: index.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
 */
        indexForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: index.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DepartmentController::index
 * @see app/Http/Controllers/DepartmentController.php:12
 * @route '/departments'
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
* @see \App\Http\Controllers\DepartmentController::setDefault
 * @see app/Http/Controllers/DepartmentController.php:25
 * @route '/departments/{id}/set-default'
 */
export const setDefault = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: setDefault.url(args, options),
    method: 'post',
})

setDefault.definition = {
    methods: ["post"],
    url: '/departments/{id}/set-default',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DepartmentController::setDefault
 * @see app/Http/Controllers/DepartmentController.php:25
 * @route '/departments/{id}/set-default'
 */
setDefault.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return setDefault.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::setDefault
 * @see app/Http/Controllers/DepartmentController.php:25
 * @route '/departments/{id}/set-default'
 */
setDefault.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: setDefault.url(args, options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DepartmentController::setDefault
 * @see app/Http/Controllers/DepartmentController.php:25
 * @route '/departments/{id}/set-default'
 */
    const setDefaultForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: setDefault.url(args, options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::setDefault
 * @see app/Http/Controllers/DepartmentController.php:25
 * @route '/departments/{id}/set-default'
 */
        setDefaultForm.post = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: setDefault.url(args, options),
            method: 'post',
        })
    
    setDefault.form = setDefaultForm
/**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
export const defaultSubDepartments = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: defaultSubDepartments.url(options),
    method: 'get',
})

defaultSubDepartments.definition = {
    methods: ["get","head"],
    url: '/departments/default/sub-departments',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
defaultSubDepartments.url = (options?: RouteQueryOptions) => {
    return defaultSubDepartments.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
defaultSubDepartments.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: defaultSubDepartments.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
defaultSubDepartments.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: defaultSubDepartments.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
    const defaultSubDepartmentsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: defaultSubDepartments.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
        defaultSubDepartmentsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: defaultSubDepartments.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DepartmentController::defaultSubDepartments
 * @see app/Http/Controllers/DepartmentController.php:146
 * @route '/departments/default/sub-departments'
 */
        defaultSubDepartmentsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: defaultSubDepartments.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    defaultSubDepartments.form = defaultSubDepartmentsForm
const departments = {
    index: Object.assign(index, index),
setDefault: Object.assign(setDefault, setDefault),
defaultSubDepartments: Object.assign(defaultSubDepartments, defaultSubDepartments),
}

export default departments