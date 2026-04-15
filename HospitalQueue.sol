// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract HospitalQueue {
    
    address public owner;
    address public hospitalTreasury;
    uint256 public constant MIN_PAYMENT = 0.01 ether;
    uint256 public constant VIP_PAYMENT = 0.05 ether;
    
    // Foydalanuvchi qancha to'lov qilganini saqlash uchun mapping
    mapping(address => uint256) public patientBalances;
    mapping(address => bool) public isVIP;
    
    // To'lov amalga oshganligi haqidagi Event
    event PaymentReceived(address indexed patient, uint256 amount, string queueType);
    event FundsWithdrawn(address indexed owner, uint256 amount);

    // Kontrakt faqat owner tomonidan boshqarilishi uchun modifier
    modifier onlyOwner() {
        require(msg.sender == owner, "Faqat kontrakt egasi ruxsat etiladi!");
        _;
    }

    constructor(address _hospitalTreasury) {
        owner = msg.sender;
        hospitalTreasury = _hospitalTreasury;
    }

    // Faqat ma'lum adreslarga xizmat ko'rsatish (Test uchun hammaga yoki if ichida)
    
    // Navbat olish va to'lov qilish (payable funksiya)
    function bookAppointment() public payable {
        // Minimal to'lov miqdorini require bilan tekshirish
        require(msg.value >= MIN_PAYMENT, "Kechirasiz, minimal to'lov miqdori 0.01 ETH!");
        
        // Agar shart bajarilsa, tracking qilamiz
        patientBalances[msg.sender] += msg.value;
        
        string memory queueStatus;

        // If/Else yordamida turli holatda turli yechimlar
        if (msg.value >= VIP_PAYMENT) {
            // VIP navbat (Tezlashtirilgan xizmat)
            isVIP[msg.sender] = true;
            queueStatus = "VIP Navbat (Birinchi kirasiz)";
            
            // Mablag'ni to'g'ridan-to'g'ri kasalxona g'aznasiga o'tkazish
            payable(hospitalTreasury).transfer(msg.value);
            
        } else {
            // Oddiy navbat
            isVIP[msg.sender] = false;
            queueStatus = "Oddiy Navbat";
            
            // Mablag' hozircha kontraktda turadi (Klinika kassasi tasdiqlagunicha)
            // Yoki qisman g'aznaga yuboriladi
        }

        // To'lov amalga oshganda Event chaqirish
        emit PaymentReceived(msg.sender, msg.value, queueStatus);
    }
    
    // Faqat belgilangan (muayyan) adresgina to'lov qila oladigan maxsus funksiya
    function specialTreatment(address specificPatient) public payable {
        // Faqat ma'lum adresdan kelgan to'lovni qabul qilish sharti
        require(msg.sender == specificPatient, "Faqat ko'rsatilgan bemor to'lay oladi!");
        require(msg.value >= MIN_PAYMENT, "Yetarli ETH yuborilmadi");
        
        patientBalances[msg.sender] += msg.value;
        payable(hospitalTreasury).transfer(msg.value);
        
        emit PaymentReceived(msg.sender, msg.value, "Maxsus Bemor Navbati");
    }

    // Faqat kontrakt egasi pul yechib olishi mumkin bo'lgan funksiya
    function withdrawFunds() public onlyOwner {
        uint256 contractBalance = address(this).balance;
        require(contractBalance > 0, "Kontraktda mablag' yo'q!");
        
        payable(owner).transfer(contractBalance);
        
        emit FundsWithdrawn(owner, contractBalance);
    }

    // Bemor balansini ko'rish (View)
    function getPatientBalance(address patient) public view returns (uint256) {
        return patientBalances[patient];
    }
}
