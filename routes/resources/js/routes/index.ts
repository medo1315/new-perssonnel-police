import { queryParams, type RouteQueryOptions, type RouteDefinition, type RouteFormDefinition, applyUrlDefaults } from './../wayfinder'
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
export const login = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
})

login.definition = {
    methods: ["get","head"],
    url: '/login',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.url = (options?: RouteQueryOptions) => {
    return login.definition.url + queryParams(options)
}

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: login.url(options),
    method: 'get',
})
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
login.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: login.url(options),
    method: 'head',
})

    /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
    const loginForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: login.url(options),
        method: 'get',
    })

            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
        loginForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: login.url(options),
            method: 'get',
        })
            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::login
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:47
 * @route '/login'
 */
        loginForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: login.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    login.form = loginForm
/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
export const logout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

logout.definition = {
    methods: ["post"],
    url: '/logout',
} satisfies RouteDefinition<["post"]>

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
logout.url = (options?: RouteQueryOptions) => {
    return logout.definition.url + queryParams(options)
}

/**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
logout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: logout.url(options),
    method: 'post',
})

    /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
    const logoutForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: logout.url(options),
        method: 'post',
    })

            /**
* @see \Laravel\Fortify\Http\Controllers\AuthenticatedSessionController::logout
 * @see vendor/laravel/fortify/src/Http/Controllers/AuthenticatedSessionController.php:100
 * @route '/logout'
 */
        logoutForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: logout.url(options),
            method: 'post',
        })
    
    logout.form = logoutForm
/**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
export const register = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: register.url(options),
    method: 'get',
})

register.definition = {
    methods: ["get","head"],
    url: '/register',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
register.url = (options?: RouteQueryOptions) => {
    return register.definition.url + queryParams(options)
}

/**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
register.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: register.url(options),
    method: 'get',
})
/**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
register.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: register.url(options),
    method: 'head',
})

    /**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
    const registerForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: register.url(options),
        method: 'get',
    })

            /**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
        registerForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: register.url(options),
            method: 'get',
        })
            /**
* @see \Laravel\Fortify\Http\Controllers\RegisteredUserController::register
 * @see vendor/laravel/fortify/src/Http/Controllers/RegisteredUserController.php:41
 * @route '/register'
 */
        registerForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: register.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    register.form = registerForm
/**
 * @see routes/web.php:23
 * @route '/'
 */
export const home = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})

home.definition = {
    methods: ["get","head"],
    url: '/',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:23
 * @route '/'
 */
home.url = (options?: RouteQueryOptions) => {
    return home.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:23
 * @route '/'
 */
home.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: home.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:23
 * @route '/'
 */
home.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: home.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:23
 * @route '/'
 */
    const homeForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: home.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:23
 * @route '/'
 */
        homeForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:23
 * @route '/'
 */
        homeForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: home.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    home.form = homeForm
/**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
export const dashboard = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})

dashboard.definition = {
    methods: ["get","head"],
    url: '/dashboard',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
dashboard.url = (options?: RouteQueryOptions) => {
    return dashboard.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
dashboard.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dashboard.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
dashboard.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dashboard.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
    const dashboardForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: dashboard.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
        dashboardForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: dashboard.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\HomeController::dashboard
 * @see app/Http/Controllers/HomeController.php:20
 * @route '/dashboard'
 */
        dashboardForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: dashboard.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    dashboard.form = dashboardForm
/**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
export const rankOverview = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rankOverview.url(options),
    method: 'get',
})

rankOverview.definition = {
    methods: ["get","head"],
    url: '/rank-overview',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
rankOverview.url = (options?: RouteQueryOptions) => {
    return rankOverview.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
rankOverview.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: rankOverview.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
rankOverview.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: rankOverview.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
    const rankOverviewForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: rankOverview.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
        rankOverviewForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rankOverview.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\RankController::rankOverview
 * @see app/Http/Controllers/RankController.php:14
 * @route '/rank-overview'
 */
        rankOverviewForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: rankOverview.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    rankOverview.form = rankOverviewForm
/**
* @see \App\Http\Controllers\RankController::rankStore
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
export const rankStore = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rankStore.url(options),
    method: 'post',
})

rankStore.definition = {
    methods: ["post"],
    url: '/rank-store',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\RankController::rankStore
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
rankStore.url = (options?: RouteQueryOptions) => {
    return rankStore.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\RankController::rankStore
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
rankStore.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: rankStore.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\RankController::rankStore
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
    const rankStoreForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: rankStore.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\RankController::rankStore
 * @see app/Http/Controllers/RankController.php:34
 * @route '/rank-store'
 */
        rankStoreForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: rankStore.url(options),
            method: 'post',
        })
    
    rankStore.form = rankStoreForm
/**
* @see \App\Http\Controllers\DepartmentController::storeDepartment
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
export const storeDepartment = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDepartment.url(options),
    method: 'post',
})

storeDepartment.definition = {
    methods: ["post"],
    url: '/store-department',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\DepartmentController::storeDepartment
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
storeDepartment.url = (options?: RouteQueryOptions) => {
    return storeDepartment.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::storeDepartment
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
storeDepartment.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeDepartment.url(options),
    method: 'post',
})

    /**
* @see \App\Http\Controllers\DepartmentController::storeDepartment
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
    const storeDepartmentForm = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: storeDepartment.url(options),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::storeDepartment
 * @see app/Http/Controllers/DepartmentController.php:33
 * @route '/store-department'
 */
        storeDepartmentForm.post = (options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: storeDepartment.url(options),
            method: 'post',
        })
    
    storeDepartment.form = storeDepartmentForm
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
* @see \App\Http\Controllers\DepartmentController::updateDepartment
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
export const updateDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateDepartment.url(args, options),
    method: 'put',
})

updateDepartment.definition = {
    methods: ["put"],
    url: '/update-department/{id}',
} satisfies RouteDefinition<["put"]>

/**
* @see \App\Http\Controllers\DepartmentController::updateDepartment
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
updateDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return updateDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::updateDepartment
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
updateDepartment.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'put'> => ({
    url: updateDepartment.url(args, options),
    method: 'put',
})

    /**
* @see \App\Http\Controllers\DepartmentController::updateDepartment
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
    const updateDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: updateDepartment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'PUT',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::updateDepartment
 * @see app/Http/Controllers/DepartmentController.php:58
 * @route '/update-department/{id}'
 */
        updateDepartmentForm.put = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: updateDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'PUT',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    updateDepartment.form = updateDepartmentForm
/**
* @see \App\Http\Controllers\DepartmentController::deleteDepartment
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
export const deleteDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteDepartment.url(args, options),
    method: 'delete',
})

deleteDepartment.definition = {
    methods: ["delete"],
    url: '/delete-department/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DepartmentController::deleteDepartment
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
deleteDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return deleteDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::deleteDepartment
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
deleteDepartment.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteDepartment.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DepartmentController::deleteDepartment
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
    const deleteDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteDepartment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::deleteDepartment
 * @see app/Http/Controllers/DepartmentController.php:74
 * @route '/delete-department/{id}'
 */
        deleteDepartmentForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteDepartment.form = deleteDepartmentForm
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
* @see \App\Http\Controllers\DepartmentController::deleteSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
export const deleteSubDepartment = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteSubDepartment.url(args, options),
    method: 'delete',
})

deleteSubDepartment.definition = {
    methods: ["delete"],
    url: '/delete-sub-department/{id}',
} satisfies RouteDefinition<["delete"]>

/**
* @see \App\Http\Controllers\DepartmentController::deleteSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
deleteSubDepartment.url = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return deleteSubDepartment.definition.url
            .replace('{id}', parsedArgs.id.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\DepartmentController::deleteSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
deleteSubDepartment.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'delete'> => ({
    url: deleteSubDepartment.url(args, options),
    method: 'delete',
})

    /**
* @see \App\Http\Controllers\DepartmentController::deleteSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
    const deleteSubDepartmentForm = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
        action: deleteSubDepartment.url(args, {
                    [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                        _method: 'DELETE',
                        ...(options?.query ?? options?.mergeQuery ?? {}),
                    }
                }),
        method: 'post',
    })

            /**
* @see \App\Http\Controllers\DepartmentController::deleteSubDepartment
 * @see app/Http/Controllers/DepartmentController.php:102
 * @route '/delete-sub-department/{id}'
 */
        deleteSubDepartmentForm.delete = (args: { id: string | number } | [id: string | number ] | string | number, options?: RouteQueryOptions): RouteFormDefinition<'post'> => ({
            action: deleteSubDepartment.url(args, {
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'DELETE',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'post',
        })
    
    deleteSubDepartment.form = deleteSubDepartmentForm
/**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
export const personRecords = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personRecords.url(options),
    method: 'get',
})

personRecords.definition = {
    methods: ["get","head"],
    url: '/person-records',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
personRecords.url = (options?: RouteQueryOptions) => {
    return personRecords.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
personRecords.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: personRecords.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
personRecords.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: personRecords.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
    const personRecordsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: personRecords.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
        personRecordsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personRecords.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\PersonRecordController::personRecords
 * @see app/Http/Controllers/PersonRecordController.php:20
 * @route '/person-records'
 */
        personRecordsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: personRecords.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    personRecords.form = personRecordsForm
/**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
export const reportPersonnel = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reportPersonnel.url(options),
    method: 'get',
})

reportPersonnel.definition = {
    methods: ["get","head"],
    url: '/report-personnel',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
reportPersonnel.url = (options?: RouteQueryOptions) => {
    return reportPersonnel.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
reportPersonnel.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: reportPersonnel.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
reportPersonnel.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: reportPersonnel.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
    const reportPersonnelForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: reportPersonnel.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
        reportPersonnelForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: reportPersonnel.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:212
 * @route '/report-personnel'
 */
        reportPersonnelForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: reportPersonnel.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    reportPersonnel.form = reportPersonnelForm
/**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
export const notifications = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: notifications.url(options),
    method: 'get',
})

notifications.definition = {
    methods: ["get","head"],
    url: '/notifications',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
notifications.url = (options?: RouteQueryOptions) => {
    return notifications.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
notifications.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: notifications.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
notifications.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: notifications.url(options),
    method: 'head',
})

    /**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
    const notificationsForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: notifications.url(options),
        method: 'get',
    })

            /**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
        notificationsForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: notifications.url(options),
            method: 'get',
        })
            /**
* @see \App\Http\Controllers\NotificationController::notifications
 * @see app/Http/Controllers/NotificationController.php:11
 * @route '/notifications'
 */
        notificationsForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: notifications.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    notifications.form = notificationsForm
/**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
export const clearCache = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: clearCache.url(options),
    method: 'get',
})

clearCache.definition = {
    methods: ["get","head"],
    url: '/clear-cache',
} satisfies RouteDefinition<["get","head"]>

/**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
clearCache.url = (options?: RouteQueryOptions) => {
    return clearCache.definition.url + queryParams(options)
}

/**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
clearCache.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: clearCache.url(options),
    method: 'get',
})
/**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
clearCache.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: clearCache.url(options),
    method: 'head',
})

    /**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
    const clearCacheForm = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
        action: clearCache.url(options),
        method: 'get',
    })

            /**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
        clearCacheForm.get = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: clearCache.url(options),
            method: 'get',
        })
            /**
 * @see routes/web.php:334
 * @route '/clear-cache'
 */
        clearCacheForm.head = (options?: RouteQueryOptions): RouteFormDefinition<'get'> => ({
            action: clearCache.url({
                        [options?.mergeQuery ? 'mergeQuery' : 'query']: {
                            _method: 'HEAD',
                            ...(options?.query ?? options?.mergeQuery ?? {}),
                        }
                    }),
            method: 'get',
        })
    
    clearCache.form = clearCacheForm