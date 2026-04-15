let web3;
let userAccount;
const contractAddress = "0x0000000000000000000000000000000000000000"; // Placeholder

const contractABI = [
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "_hospitalTreasury",
				"type": "address"
			}
		],
		"stateMutability": "nonpayable",
		"type": "constructor"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "owner",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			}
		],
		"name": "FundsWithdrawn",
		"type": "event"
	},
	{
		"anonymous": false,
		"inputs": [
			{
				"indexed": true,
				"internalType": "address",
				"name": "patient",
				"type": "address"
			},
			{
				"indexed": false,
				"internalType": "uint256",
				"name": "amount",
				"type": "uint256"
			},
			{
				"indexed": false,
				"internalType": "string",
				"name": "queueType",
				"type": "string"
			}
		],
		"name": "PaymentReceived",
		"type": "event"
	},
	{
		"inputs": [],
		"name": "MIN_PAYMENT",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "VIP_PAYMENT",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "bookAppointment",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "patient",
				"type": "address"
			}
		],
		"name": "getPatientBalance",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "hospitalTreasury",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "isVIP",
		"outputs": [
			{
				"internalType": "bool",
				"name": "",
				"type": "bool"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "owner",
		"outputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "",
				"type": "address"
			}
		],
		"name": "patientBalances",
		"outputs": [
			{
				"internalType": "uint256",
				"name": "",
				"type": "uint256"
			}
		],
		"stateMutability": "view",
		"type": "function"
	},
	{
		"inputs": [
			{
				"internalType": "address",
				"name": "specificPatient",
				"type": "address"
			}
		],
		"name": "specialTreatment",
		"outputs": [],
		"stateMutability": "payable",
		"type": "function"
	},
	{
		"inputs": [],
		"name": "withdrawFunds",
		"outputs": [],
		"stateMutability": "nonpayable",
		"type": "function"
	}
];

const connectBtn = document.getElementById('connectBtn');
const walletAddressSpan = document.getElementById('walletAddress');
const patientBalanceSpan = document.getElementById('patientBalance');
const txStatusDiv = document.getElementById('txStatus');

function logStatus(msg, color="#a5d6a7") {
    const time = new Date().toLocaleTimeString();
    txStatusDiv.innerHTML = `<span style="color:#888">[${time}]</span> <span style="color:${color}">${msg}</span><br>` + txStatusDiv.innerHTML;
}

async function connectWallet() {
    if (window.ethereum) {
        try {
            web3 = new Web3(window.ethereum);
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            userAccount = accounts[0];
            
            walletAddressSpan.innerText = userAccount.substring(0, 6) + "..." + userAccount.substring(38);
            connectBtn.innerText = "Ulangan";
            connectBtn.style.background = "rgba(0, 173, 181, 0.2)";
            connectBtn.style.color = "var(--primary)";
            
            logStatus("Hamyon muvaffaqiyatli ulandi: " + userAccount);
            
            // Try to load simulated balance
            patientBalanceSpan.innerText = "0 ETH"; // Real data relies on deployed contract
            
        } catch (error) {
            logStatus("Ulanish bekor qilindi yoki xatolik: " + error.message, "var(--danger)");
        }
    } else {
        alert("MetaMask o'rnatilmagan!");
    }
}

function getContract() {
    if (!web3 || !userAccount) throw new Error("Oldin hamyonni ulang!");
    // Requires a real deployed contract address to fully function on a network
    return new web3.eth.Contract(contractABI, contractAddress);
}

// 1. Normal/VIP Navbat Olish
async function bookAppointment() {
    try {
        const amountEth = document.getElementById('ethAmount').value;
        if (!amountEth || amountEth < 0.01) {
            alert("Miniman to'lov 0.01 ETH qilib belgilangan.");
            return;
        }

        const contract = getContract();
        const valueWei = web3.utils.toWei(amountEth.toString(), "ether");

        logStatus(`Tranzaksiya yuborilmoqda... Qiymati: ${amountEth} ETH`, "#f59e0b");
        
        // This will fail if contractAddress is 0x000... so we catch and simulate for demo logic expectations
        const tx = await contract.methods.bookAppointment().send({ from: userAccount, value: valueWei });
        
        logStatus(`To'lov tasdiqlandi! Tx Hash: ${tx.transactionHash}`);
    } catch (error) {
        if (error.message.includes("Oldin hamyonni ulang")) {
            alert(error.message);
        } else {
            // Simulated transaction fallback info 
            logStatus(`Xatolik: Tarmoqda shartnoma mavjud emas yoki foydalanuvchi bekor qildi. ("${error.message.split('\\n')[0]}")`, "var(--danger)");
        }
    }
}

// 2. Specific Address Logic
async function specialTreatment() {
    try {
        const targetAddress = document.getElementById('allowedAddress').value.trim();
        if (!web3.utils.isAddress(targetAddress)) {
            alert("To'g'ri adres kiriting!");
            return;
        }
        
        const contract = getContract();
        const valueWei = web3.utils.toWei("0.02", "ether"); // static test value

        logStatus(`Maxsus to'lov chaqirilmoqda...`, "#f59e0b");
        await contract.methods.specialTreatment(targetAddress).send({ from: userAccount, value: valueWei });

    } catch (error) {
        logStatus(`Maxsus to'lov barbod bo'ldi: ${error.message.split('\\n')[0]}`, "var(--danger)");
    }
}

// 3. Admin Withdraw
async function withdrawFunds() {
    try {
        const contract = getContract();
        logStatus(`Admin tomonidan pul yechish ruxsati so'ralmoqda...`, "#f59e0b");
        await contract.methods.withdrawFunds().send({ from: userAccount });
        logStatus(`Pullar muvaffaqiyatli yechib olindi!`);
    } catch (error) {
        logStatus(`Xatolik: Siz Contract Owner emassiz. (${error.message.split('\\n')[0]})`, "var(--danger)");
    }
}

window.onload = () => {
    logStatus("Tizim yuklandi. Iltimos MetaMask ga ulaning.");
};
