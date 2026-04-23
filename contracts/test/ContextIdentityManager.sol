// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title ContextIdentityManager
 * @dev Manages multiple identities per entity in different contexts (Pirandello Model)
 * 
 * Model:
 * - Entity: Master entity (e.g., a person)
 * - Context: Domain/context (e.g., "professional", "artistic", "social")
 * - Identity: Manifestation of Entity in a Context (DID)
 * - Person: Representation that an Agent has of an Entity (agent.representation)
 */
contract ContextIdentityManager is AccessControl, ReentrancyGuard {
    bytes32 public constant OPERATOR_ROLE = keccak256("OPERATOR_ROLE");
    
    struct ContextIdentity {
        address entityId;      // Master entity identifier
        string contextId;      // Context identifier
        address identityDID;   // DID for this identity in this context
        uint256 createdAt;
        bool active;
    }
    
    struct Person {
        address agent;              // Agent (who forms the representation)
        address representation;     // Representation (of whom)
        string contextId;           // Context
        uint256 createdAt;
        bool active;
    }
    
    // entityId => contextId => ContextIdentity
    mapping(address => mapping(string => ContextIdentity)) public entityIdentities;
    
    // agent => representation => contextId => Person
    mapping(address => mapping(address => mapping(string => Person))) public persons;
    
    // Track all contexts for an entity
    mapping(address => string[]) public entityContexts;
    
    // Track all persons for an agent
    mapping(address => address[]) public agentRepresentations;
    
    event ContextCreated(string indexed contextId, string name);
    event ContextIdentityCreated(
        address indexed entityId,
        string indexed contextId,
        address indexed identityDID
    );
    event PersonCreated(
        address indexed agent,
        address indexed representation,
        string indexed contextId
    );
    
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(OPERATOR_ROLE, msg.sender);
    }
    
    /**
     * @dev Create a context
     */
    function createContext(
        string memory contextId,
        string memory name
    ) external onlyRole(OPERATOR_ROLE) {
        require(bytes(contextId).length > 0, "Invalid context ID");
        require(bytes(name).length > 0, "Invalid name");
        
        emit ContextCreated(contextId, name);
    }
    
    /**
     * @dev Create identity for entity in a context
     * @param entityId Master entity identifier
     * @param contextId Context identifier
     * @param identityDID DID for this identity in this context
     */
    function createContextIdentity(
        address entityId,
        string memory contextId,
        address identityDID
    ) external onlyRole(OPERATOR_ROLE) nonReentrant {
        require(entityId != address(0), "Invalid entity ID");
        require(identityDID != address(0), "Invalid identity DID");
        require(bytes(contextId).length > 0, "Invalid context ID");
        require(
            entityIdentities[entityId][contextId].createdAt == 0,
            "Identity already exists in context"
        );
        
        entityIdentities[entityId][contextId] = ContextIdentity({
            entityId: entityId,
            contextId: contextId,
            identityDID: identityDID,
            createdAt: block.timestamp,
            active: true
        });
        
        // Track context for entity
        entityContexts[entityId].push(contextId);
        
        emit ContextIdentityCreated(entityId, contextId, identityDID);
    }
    
    /**
     * @dev Get identity for entity in a context
     */
    function getIdentityInContext(
        address entityId,
        string memory contextId
    ) external view returns (address) {
        ContextIdentity memory identity = entityIdentities[entityId][contextId];
        require(identity.createdAt > 0, "Identity not found in context");
        return identity.identityDID;
    }
    
    /**
     * @dev Check if identity exists in context
     */
    function hasIdentityInContext(
        address entityId,
        string memory contextId
    ) external view returns (bool) {
        return entityIdentities[entityId][contextId].createdAt > 0;
    }
    
    /**
     * @dev Get all contexts for an entity
     */
    function getEntityContexts(address entityId) external view returns (string[] memory) {
        return entityContexts[entityId];
    }
    
    /**
     * @dev Create Person (agent.representation)
     * Person = representation that an Agent has of an Entity
     */
    function createPerson(
        address agent,
        address representation,
        string memory contextId
    ) external onlyRole(OPERATOR_ROLE) nonReentrant {
        require(agent != address(0), "Invalid agent");
        require(representation != address(0), "Invalid representation");
        require(bytes(contextId).length > 0, "Invalid context ID");
        require(
            persons[agent][representation][contextId].createdAt == 0,
            "Person already exists"
        );
        
        persons[agent][representation][contextId] = Person({
            agent: agent,
            representation: representation,
            contextId: contextId,
            createdAt: block.timestamp,
            active: true
        });
        
        // Track representations for agent
        agentRepresentations[agent].push(representation);
        
        emit PersonCreated(agent, representation, contextId);
    }
    
    /**
     * @dev Get Person
     */
    function getPerson(
        address agent,
        address representation,
        string memory contextId
    ) external view returns (Person memory) {
        Person memory person = persons[agent][representation][contextId];
        require(person.createdAt > 0, "Person not found");
        return person;
    }
    
    /**
     * @dev Check if Person exists
     */
    function personExists(
        address agent,
        address representation,
        string memory contextId
    ) external view returns (bool) {
        return persons[agent][representation][contextId].createdAt > 0;
    }
    
    /**
     * @dev Get all representations for an agent
     */
    function getAgentRepresentations(address agent) external view returns (address[] memory) {
        return agentRepresentations[agent];
    }
    
    /**
     * @dev Deactivate identity in context
     */
    function deactivateIdentity(
        address entityId,
        string memory contextId
    ) external onlyRole(OPERATOR_ROLE) {
        require(
            entityIdentities[entityId][contextId].createdAt > 0,
            "Identity not found"
        );
        entityIdentities[entityId][contextId].active = false;
    }
    
    /**
     * @dev Deactivate Person
     */
    function deactivatePerson(
        address agent,
        address representation,
        string memory contextId
    ) external onlyRole(OPERATOR_ROLE) {
        require(
            persons[agent][representation][contextId].createdAt > 0,
            "Person not found"
        );
        persons[agent][representation][contextId].active = false;
    }
}

