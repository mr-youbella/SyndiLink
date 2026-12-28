const uuidPattern =
    "^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$";

const floorSchema = {
    type: "object",
    additionalProperties: false,

    required: [
        "floor_number",
        "apartments",
    ],

    properties: {
        floor_number: {
            type: "integer",
            minimum: 0,
            maximum: 19,
        },

        apartments: {
            type: "array",
            maxItems: 31,

            items: {
                type: "string",
                minLength: 1,
                maxLength: 50,
                pattern: ".*\\S.*",
            },
        },
    },
};

export const createBuildingSchema = {
    body: {
        type: "object",
        additionalProperties: false,

        required: [
            "name",
            "role",
            "city",
            "neighborhood",
            "street",
            "monthly_fee",
            "floors",
        ],

        properties: {
            name: {
                type: "string",
                minLength: 1,
                maxLength: 150,
            },

            description: {
                type: "string",
                maxLength: 1500,
            },

            role: {
                type: "string",
                enum: ["owner", "syndic"],
            },

            city: {
                type: "string",
                minLength: 1,
                maxLength: 100,
            },

            neighborhood: {
                type: "string",
                minLength: 1,
                maxLength: 150,
            },

            street: {
                type: "string",
                minLength: 1,
                maxLength: 255,
            },

            building_number: {
                type: "string",
                maxLength: 50,
            },

            postal_code: {
                type: "string",
                maxLength: 20,
            },

            latitude: {
                type: "number",
                minimum: -90,
                maximum: 90,
            },

            longitude: {
                type: "number",
                minimum: -180,
                maximum: 180,
            },

            monthly_fee: {
                type: "number",
                minimum: 0,
                maximum: 99999999.99,
            },

            cover_image_url: {
                type: "string",
                maxLength: 2048,
            },

            floors: {
                type: "array",
                minItems: 1,
                maxItems: 20,
                items: floorSchema,
            },
        },
    },
};

export const buildingParamsSchema = {
    params: {
        type: "object",
        required: ["id"],

        properties: {
            id: {
                type: "string",
                pattern: uuidPattern,
            },
        },
    },
};

export const buildingListQuerySchema = {
    querystring: {
        type: "object",
        additionalProperties: false,

        properties: {
            page: {
                type: "integer",
                minimum: 1,
                default: 1,
            },

            limit: {
                type: "integer",
                minimum: 1,
                maximum: 100,
                default: 20,
            },
        },
    },
};

export const uploadCoverSchema = {
    consumes: ["multipart/form-data"],
};


export const updateBuildingSchema = {
    body: {
        type: "object",
        additionalProperties: false,

        minProperties: 1,

        properties: {
            name: {
                type: "string",
                minLength: 1,
                maxLength: 150,
            },

            description: {
                type: "string",
                maxLength: 1500,
            },

            city: {
                type: "string",
                minLength: 1,
                maxLength: 100,
            },

            neighborhood: {
                type: "string",
                minLength: 1,
                maxLength: 150,
            },

            street: {
                type: "string",
                minLength: 1,
                maxLength: 255,
            },

            building_number: {
                type: "string",
                maxLength: 50,
            },

            postal_code: {
                type: "string",
                maxLength: 20,
            },

            latitude: {
                anyOf: [
                    {
                        type: "number",
                        minimum: -90,
                        maximum: 90,
                    },
                    {
                        type: "null",
                    },
                ],
            },

            longitude: {
                anyOf: [
                    {
                        type: "number",
                        minimum: -180,
                        maximum: 180,
                    },
                    {
                        type: "null",
                    },
                ],
            },

            cover_image_url: {
                anyOf: [
                    {
                        type: "string",
                        maxLength: 2048,
                    },
                    {
                        type: "null",
                    },
                ],
            },
        },
    },
};

export const buildingMembersParamsSchema = {
    body: {
        type: "object",
        required: ["id"],
        properties: {
            id: {
                type: "string",
                minLength: 1,
            },
			appartment: {
				type: "array",
				items: {
					type: "object",
					properties: {
						number: {
							type: "string",
							minLength: 1,
						},
					},
					required: ["number"],
				},
			},
		},
	},
};

export const getBuildingMembersParamsSchema = {
    params: {
        type: "object",
        required: ["id"],
        properties: {
            id: {
                type: "string",
                minLength: 1,
            },
		},
	},
};