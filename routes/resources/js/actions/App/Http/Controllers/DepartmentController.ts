import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../../../../wayfinder'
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
/**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
export const showDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showDepartment.url(args, options),
    method: 'get',
})

showDepartment.definition = {
    methods: ["get","head"],
    url: '/departments/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
showDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return showDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
showDepartment.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showDepartment.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
showDepartment.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showDepartment.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
    const showDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showDepartment.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
        showDepartmentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showDepartment.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DepartmentController::showDepartment
 * @see app/Http/Controllers/DepartmentController.php:116
 * @route '/departments/{id}'
 */
        showDepartmentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showDepartment.form = showDepartmentForm
/**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
export const showSubDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showSubDepartment.url(args, options),
    method: 'get',
})

showSubDepartment.definition = {
    methods: ["get","head"],
    url: '/departments/sub/{id}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
showSubDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return showSubDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
showSubDepartment.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: showSubDepartment.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
showSubDepartment.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: showSubDepartment.url(args, options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
    const showSubDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: showSubDepartment.url(args, options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
        showSubDepartmentForm.get = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showSubDepartment.url(args, options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\DepartmentController::showSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:130
 * @route '/departments/sub/{id}'
 */
        showSubDepartmentForm.head = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: showSubDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    showSubDepartment.form = showSubDepartmentForm
/**
* @see \App\Http\Controllers\DepartmentController::store_department
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
export const store_department = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store_department.url(options),
    method: 'post',
})

store_department.definition = {
    methods: ["post"],
    url: '/store-department',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DepartmentController::store_department
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
store_department.url = (options?: RouteQueryOptions) => {
    return store_department.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::store_department
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
store_department.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store_department.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DepartmentController::store_department
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
    const store_departmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: store_department.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::store_department
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
        store_departmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: store_department.url(options),
            method: 'post',
        })
    
    store_department.form = store_departmentForm
/**
* @see \App\Http\Controllers\DepartmentController::storeSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:46
 * @route '/store-sub-department'
 */
export const storeSubDepartment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeSubDepartment.url(options),
    method: 'post',
})

storeSubDepartment.definition = {
    methods: ["post"],
    url: '/store-sub-department',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DepartmentController::storeSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:46
 * @route '/store-sub-department'
 */
storeSubDepartment.url = (options?: RouteQueryOptions) => {
    return storeSubDepartment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::storeSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:46
 * @route '/store-sub-department'
 */
storeSubDepartment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeSubDepartment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DepartmentController::storeSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:46
 * @route '/store-sub-department'
 */
    const storeSubDepartmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeSubDepartment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::storeSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:46
 * @route '/store-sub-department'
 */
        storeSubDepartmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeSubDepartment.url(options),
            method: 'post',
        })
    
    storeSubDepartment.form = storeSubDepartmentForm
/**
* @see \App\Http\Controllers\DepartmentController::update
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
export const update = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

update.definition = {
    methods: ["put"],
    url: '/update-department/{id}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\DepartmentController::update
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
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
* @see \App\Http\Controllers\DepartmentController::update
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
update.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: update.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\DepartmentController::update
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
    const updateForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: update.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::update
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
        updateForm.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: update.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    update.form = updateForm
/**
* @see \App\Http\Controllers\DepartmentController::destroy
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
export const destroy = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

destroy.definition = {
    methods: ["delete"],
    url: '/delete-department/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DepartmentController::destroy
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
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
* @see \App\Http\Controllers\DepartmentController::destroy
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
destroy.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroy.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DepartmentController::destroy
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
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
* @see \App\Http\Controllers\DepartmentController::destroy
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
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
/**
* @see \App\Http\Controllers\DepartmentController::updateSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:90
 * @route '/update-sub-department/{id}'
 */
export const updateSubDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateSubDepartment.url(args, options),
    method: 'put',
})

updateSubDepartment.definition = {
    methods: ["put"],
    url: '/update-sub-department/{id}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\DepartmentController::updateSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:90
 * @route '/update-sub-department/{id}'
 */
updateSubDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return updateSubDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::updateSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:90
 * @route '/update-sub-department/{id}'
 */
updateSubDepartment.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateSubDepartment.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\DepartmentController::updateSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:90
 * @route '/update-sub-department/{id}'
 */
    const updateSubDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateSubDepartment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::updateSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:90
 * @route '/update-sub-department/{id}'
 */
        updateSubDepartmentForm.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateSubDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateSubDepartment.form = updateSubDepartmentForm
/**
* @see \App\Http\Controllers\DepartmentController::destroySubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
export const destroySubDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroySubDepartment.url(args, options),
    method: 'delete',
})

destroySubDepartment.definition = {
    methods: ["delete"],
    url: '/delete-sub-department/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DepartmentController::destroySubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
destroySubDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return destroySubDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::destroySubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
destroySubDepartment.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: destroySubDepartment.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DepartmentController::destroySubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
    const destroySubDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: destroySubDepartment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::destroySubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
        destroySubDepartmentForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: destroySubDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    destroySubDepartment.form = destroySubDepartmentForm
const DepartmentController = { index, setDefault, defaultSubDepartments, showDepartment, showSubDepartment, store_department, storeSubDepartment, update, destroy, updateSubDepartment, destroySubDepartment }

export default DepartmentController