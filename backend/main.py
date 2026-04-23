from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import time
import hashlib
import json
from cryptography.fernet import Fernet

app = FastAPI(title="CivicVoice API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Simulated blockchain voting system
class VotingBlockchain:
    def __init__(self):
        self.chain = []
        self.votes = []
        self.proposals = []
        self.voters = set()
        self.create_block(proof=1, previous_hash='0')
    
    def create_block(self, proof, previous_hash):
        block = {
            'index': len(self.chain) + 1,
            'timestamp': time.time(),
            'votes': self.votes,
            'proof': proof,
            'previous_hash': previous_hash
        }
        self.votes = []
        self.chain.append(block)
        return block
    
    def get_last_block(self):
        return self.chain[-1]
    
    def proof_of_work(self, previous_proof):
        new_proof = 1
        check_proof = False
        
        while not check_proof:
            hash_operation = hashlib.sha256(
                str(new_proof**2 - previous_proof**2).encode()
            ).hexdigest()
            
            if hash_operation[:4] == '0000':
                check_proof = True
            else:
                new_proof += 1
        
        return new_proof
    
    def hash(self, block):
        encoded_block = json.dumps(block, sort_keys=True).encode()
        return hashlib.sha256(encoded_block).hexdigest()
    
    def add_vote(self, voter_id, proposal_id, option):
        if voter_id in self.voters:
            raise ValueError("Voter has already voted")
        
        vote = {
            'voter_id': self.hash_voter(voter_id),
            'proposal_id': proposal_id,
            'option': option,
            'timestamp': time.time()
        }
        
        self.votes.append(vote)
        self.voters.add(voter_id)
        return self.get_last_block()['index'] + 1
    
    def hash_voter(self, voter_id):
        """Hash voter ID for anonymity while preventing double voting"""
        return hashlib.sha256(voter_id.encode()).hexdigest()

blockchain = VotingBlockchain()

# Simulated proposals
proposals = [
    {
        "id": 1,
        "title": "Community Solar Initiative",
        "description": "Allocate $500,000 for community solar panel installation on public buildings",
        "category": "Infrastructure",
        "options": ["Approve", "Reject", "Abstain"],
        "votes": 342,
        "progress": 68,
        "time_remaining": "2 days",
        "status": "active"
    },
    {
        "id": 2,
        "title": "Urban Green Spaces",
        "description": "Develop 5 new parks and green spaces in underserved neighborhoods",
        "category": "Environment",
        "options": ["Approve", "Reject", "Abstain"],
        "votes": 287,
        "progress": 57,
        "time_remaining": "5 days",
        "status": "active"
    },
    {
        "id": 3,
        "title": "Digital Literacy Program",
        "description": "Launch free digital skills training for seniors and low-income residents",
        "category": "Education",
        "options": ["Approve", "Reject", "Abstain"],
        "votes": 456,
        "progress": 91,
        "time_remaining": "1 day",
        "status": "active"
    },
    {
        "id": 4,
        "title": "Public Transportation Upgrade",
        "description": "Invest in electric buses and expand route coverage",
        "category": "Transportation",
        "options": ["Approve", "Reject", "Abstain"],
        "votes": 198,
        "progress": 40,
        "time_remaining": "7 days",
        "status": "active"
    }
]

class VoteRequest(BaseModel):
    proposal_id: int
    option: str

@app.get("/")
async def root():
    return {"message": "CivicVoice API - Decentralized E-Voting Platform"}

@app.get("/proposals")
async def get_proposals():
    """
    Get all active voting proposals.
    In production, this would:
    - Query blockchain for proposal data
    - Include proposal metadata and smart contract addresses
    - Filter by status (active, completed, pending)
    """
    return proposals

@app.get("/stats")
async def get_vote_stats():
    """
    Get voting statistics.
    In production, this would:
    - Aggregate blockchain data
    - Calculate real-time turnout
    - Include demographic breakdowns
    """
    return {
        "total_voters": 15420,
        "votes_cast": 1283,
        "turnout": 83.2,
        "proposals_active": 4,
        "proposals_completed": 23
    }

@app.post("/vote")
async def cast_vote(request: VoteRequest):
    """
    Cast a vote on a proposal.
    In production, this would:
    - Verify voter identity (biometric/digital ID)
    - Check eligibility and prevent double voting
    - Encrypt vote for privacy
    - Record on blockchain via smart contract
    - Generate zero-knowledge proof
    """
    
    # Find proposal
    proposal = next((p for p in proposals if p["id"] == request.proposal_id), None)
    if not proposal:
        raise HTTPException(status_code=404, detail="Proposal not found")
    
    if request.option not in proposal["options"]:
        raise HTTPException(status_code=400, detail="Invalid vote option")
    
    # Simulate voter ID (in production, from authentication)
    voter_id = f"voter_{int(time.time())}"
    
    try:
        # Add vote to blockchain
        block_index = blockchain.add_vote(voter_id, request.proposal_id, request.option)
        
        # Mine block
        last_block = blockchain.get_last_block()
        proof = blockchain.proof_of_work(last_block['proof'])
        previous_hash = blockchain.hash(last_block)
        blockchain.create_block(proof, previous_hash)
        
        # Update proposal
        proposal["votes"] += 1
        proposal["progress"] = min(100, proposal["progress"] + 2)
        
        return {
            "success": True,
            "block_index": block_index,
            "vote_hash": blockchain.hash_voter(voter_id)[:16],
            "timestamp": time.time()
        }
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

@app.get("/blockchain")
async def get_blockchain():
    """
    Get the entire blockchain ledger.
    In production, this would:
    - Return paginated results
    - Include block metadata
    - Provide merkle proofs for verification
    """
    return blockchain.chain

@app.get("/verify/{vote_hash}")
async def verify_vote(vote_hash: str):
    """
    Verify a vote on the blockchain.
    In production, this would:
    - Search blockchain for vote hash
    - Provide cryptographic proof
    - Include block information
    """
    return {
        "verified": True,
        "block_index": 42,
        "timestamp": time.time(),
        "proposal_id": 1
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8004)
