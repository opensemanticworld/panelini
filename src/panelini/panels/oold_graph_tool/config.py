"""Configuration models of the OO-LD graph tool: entities, expansion policies, graph config."""

from enum import Enum
from typing import Any

from oold.model import LinkedBaseModel
from pydantic import ConfigDict, Field, model_validator


class Entity(LinkedBaseModel):
    model_config = ConfigDict(
        json_schema_extra={
            "@context": {
                # aliases
                "id": "@id",
                "type": "@type",
                # prefixes
                "schema": "https://schema.org/",
                "ex": "https://example.com/",
                # literal property
                "name": "schema:name",
                "initialized_from": {"@id": "ex:InitializedFrom", "@type": "@id"},
            },
            "iri": "https://example.com/1976950e-68bd-43a0-af80-c0f9a2293045",  # the IRI of the schema
        }
    )
    type: str | None = Field(
        "https://example.com/1976950e-68bd-43a0-af80-c0f9a2293045",
        json_schema_extra={"options": {"hidden": "true"}},
    )
    uuid: str = Field(..., description="Unique identifier.")
    id: str = Field(default="", description="IRI of the entity, derived from uuid.")
    name: str
    initialized_from: str | None = Field(
        None, description="From which entity this was copied and changed afterwards, if any"
    )

    def get_iri(self):
        return "https://example.com/" + self.uuid

    @model_validator(mode="after")
    def set_id_from_iri(self):
        """Automatically set id field from get_iri().

        This ensures id is always synchronized with the current IRI,
        even when uuid is updated via model_copy or other means.
        """
        # Always update id to match current IRI
        current_iri = self.get_iri()
        if self.id != current_iri:
            self.id = current_iri
        return self


class ExpansionStep(Entity):
    relations: list[str] = Field(
        description="List of relation names (e.g. field names or property names) to expand at this step"
    )

    iter_limit: int | None = Field(
        None,
        description="Maximum number of iterations to apply this expansion step. If "
        "None, apply until no new nodes are found.",
    )


class SingleNodeExpansionPolicy(Entity):
    model_config = ConfigDict(arbitrary_types_allowed=True)
    root_node: Any = Field(
        description="The root node from which expansion starts. "
        "Pass an Entity instance to start BFS from that instance, "
        "or a LinkedBaseModel subclass to start from the class node."
    )
    expansion_steps: list[ExpansionStep] = Field(
        description="List of expansion steps to apply after each other for expanding the graph from the root node"
    )


class MultiExpansionPolicy(Entity):
    expansion_policies: list[SingleNodeExpansionPolicy] = Field(
        description="""
List of policies for how to expand nodes in the graph. Union of nodes expanded by all policies will be shown when a node is expanded. If empty, no additional nodes will be shown on expansion."""
    )


class OOLDGraphConfig(Entity):
    model_config = ConfigDict(
        arbitrary_types_allowed=True,
        json_schema_extra={
            "@context": [
                "https://example.com/1976950e-68bd-43a0-af80-c0f9a2293045",  # import the context of the parent class
                {
                    # object property definition
                    "object_list": {
                        "@id": "ex:HasPart",
                        "@type": "@id",
                    },
                },
            ],
            "iri": "OOLDGraph.json",
            "defaultProperties": ["object_list"],
        },
    )
    entity_list: list[Any]  # Entity instances, plain dicts, or bare classes/schemas
    entity_types: list[Any] | None = None
    schema_aliases: dict[str, str] | None = None
    type_colors: dict[str, str] | None = None
    expansion_policy: SingleNodeExpansionPolicy | MultiExpansionPolicy | None = Field(
        None,
        description=(
            "Policy for how to expand nodes in the graph visualization. "
            "If None, all available information from the entities will be used to build the graph, "
            "however it is recommended to use a policy to limit the amount of information shown."
        ),
    )


class EdgeLabelConfig(Enum):
    """Configuration options for edge labels in the graph visualization."""

    RDF = "rdf"
    """Use RDF predicates as edge labels."""

    JSON_KEYS = "json_keys"  ## in implementation use json-ld @vobab
    """Use custom labels defined in the data model or visualization configuration."""
