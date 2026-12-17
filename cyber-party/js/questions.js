// Cyber Party question bank.
// Built from the Networking Study Guide (units 1, 3, 4, 5, 6) and the
// "Cyber 2" Gimkit test-style questions (marked gk: true).
//
// Two kinds of prompt:
//   list -> "name one" prompts with many right answers. The topic stays on the
//           prompt until every answer has been used, then moves on.
//   mcq  -> one right answer out of four, typed in (or its letter A-D from
//           the hint list). Each player gets two guesses.
//
// In a list answer, the first string is what is shown on screen; the rest
// are other spellings that also count. A RegExp also counts as a spelling.

(function () {
  const A = (label, ...aliases) => ({ label, aliases: [label, ...aliases] });
  const list = (q, answers) => ({ type: 'list', q, answers });
  const mcq = (q, options, gk, acc) => ({ type: 'mcq', q, options, a: 0, gk: !!gk, answer: acc[0], accept: acc });
  // NOTE: in every mcq the FIRST option is the right one. The host shuffles
  // the options before showing them as a hint, and never sends the answer to
  // players. Players TYPE their answer: the last argument lists what counts
  // (first entry = the short answer shown afterwards; RegExps are tested
  // against the typed text with spaces and punctuation removed).

  const layer = (n, name, ...more) => A(name, `layer ${n}`, `layer${n}`, `l${n}`, `${name} layer`, ...more);

  const UNITS = [
    {
      id: 'u1', short: 'U1 FUNDAMENTALS', name: 'Unit 1 · Network Fundamentals', topics: [
        {
          title: 'OSI Model', items: [
            list('Name a layer of the OSI model', [
              layer(1, 'Physical'), layer(2, 'Data Link', 'datalink'), layer(3, 'Network'),
              layer(4, 'Transport'), layer(5, 'Session'), layer(6, 'Presentation'), layer(7, 'Application'),
            ]),
            mcq('A cable is damaged so that no electrical pulses, light, or radio signals reach the next device. At which OSI layer does this problem exist?',
              ['Layer 1, Physical', 'Layer 2, Data Link', 'Layer 3, Network', 'Layer 4, Transport'], true, ['Physical', /physical|^layer1$|^l1$|^1$|^(the)?(first|bottom|lowest)(layer)?$/]),
            mcq('Which OSI layer is responsible for addressing, routing, and finding the path data takes from one network to another?',
              ['Layer 3, Network', 'Layer 2, Data Link', 'Layer 4, Transport', 'Layer 7, Application'], true, ['Network', /^network(layer)?$|^layer3$|^l3$|^3$/]),
            mcq('Which OSI layer converts compressed, encrypted, or encoded data into readable plain text?',
              ['Presentation', 'Session', 'Application', 'Transport'], false, ['Presentation', /presentation|^layer6$|^l6$|^6$/]),
            mcq('"Please Do Not Throw Sausage Pizza Away" lists the OSI layers in which order?',
              ['Layer 1 up to Layer 7', 'Layer 7 down to Layer 1', 'Only the upper layers', 'Alphabetical order'], false, ['Layer 1 up to 7', /^(from)?(layer)?1(up)?to(layer)?7$|^17$|bottom(to(the)?)?(up|top)|^up($|ward|from|to)|physical(up)?to(the)?application/]),
            mcq('On the SENDING device, which way does data move through the OSI layers?',
              ['Down, from Layer 7 to Layer 1', 'Up, from Layer 1 to Layer 7', 'Only through Layers 3 and 4', 'It skips the Physical layer'], false, ['Down, 7 to 1', /down|^(from)?(layer)?7to(layer)?1$|^71$|top(to(the)?)?(bottom|down)|application(down)?to(the)?physical/]),
          ]
        },
        {
          title: 'Network Topologies', items: [
            list('Name a network topology', [
              A('Mesh'), A('Star', 'hub and spoke', 'hub-and-spoke'), A('Bus'), A('Ring', 'dual ring'), A('Hybrid'),
            ]),
            list('Name a network type by size or purpose (like LAN)', [
              A('PAN', 'personal area network'), A('LAN', 'local area network'), A('CAN', 'campus area network'),
              A('MAN', 'metropolitan area network', 'metro area network'), A('WAN', 'wide area network'),
              A('WLAN', 'wireless lan', 'wireless local area network'), A('SAN', 'storage area network'),
              A('SD-WAN', 'software defined wan', 'software-defined wan'),
            ]),
            mcq('A school lab connects all 20 PCs to a single central switch, and the switch fails during class. What is the result?',
              ['Every PC loses connectivity, because the switch is a single point of failure', 'Only the PC closest to the switch goes down', 'The PCs automatically form a mesh and keep working', 'Traffic reroutes around the ring'], true, ['They all lose connectivity', /(all|every|whole|entire|network|lab|they|pcs|computers).*(lose|lost|down|offline|disconnect|fail|stop|nointernet|noconnect|cant|cannot|break|crash|dead)|singlepoint|everyone|noone|nobody|noneof|nothingworks/]),
            mcq('In which topology is every device connected to every other device?',
              ['Mesh', 'Star', 'Bus', 'Ring'], false, ['Mesh', /^mesh/]),
            mcq('In which model does each machine act as both client and server and control its own usernames, passwords, and rights?',
              ['Peer-to-peer', 'Client-server', 'Hub-and-spoke', 'Storage area network'], false, ['Peer-to-peer', /peer|^p2p$/]),
          ]
        },
        {
          title: 'Network Types & Provider Links', items: [
            list('Name a type of internet provider link', [
              A('Satellite', 'starlink', 'hughesnet'), A('DSL', 'digital subscriber line'), A('Cable', 'cable internet', 'coaxial'),
              A('Leased line', 'leased'), A('Metro-optical', 'metro optical', 'metrooptical'),
            ]),
            list('Name a virtualization term from the guide', [
              A('vSwitch', 'virtual switch'), A('vNIC', 'virtual nic', 'virtual network interface card'),
              A('NFV', 'network function virtualization'), A('Hypervisor'),
            ]),
            mcq('What is the demarcation point (demarc) on a network?',
              ['Where the ISP\'s service ends and the customer\'s network begins', 'The center of a star topology', 'The router that owns the Virtual IP', 'The last hop before a website\'s server'], true, ['Where the ISP hands off to the customer', /isp|provider|customer|handoff|handsoff|servicestops|serviceends/]),
            mcq('Which device sits between the customer and the phone company and can send diagnostic information back to the phone company?',
              ['Smartjack', 'Hypervisor', 'vSwitch', 'Transceiver'], false, ['Smartjack', /smartjack/]),
          ]
        },
        {
          title: 'Copper Cables', items: [
            list('Name an Ethernet cable category', [
              A('Cat 5e', 'cat5e', 'category 5e', '5e'), A('Cat 6', 'cat6', 'category 6'),
              A('Cat 6A', 'cat6a', 'category 6a', '6a'), A('Cat 7', 'cat7', 'category 7'), A('Cat 8', 'cat8', 'category 8'),
            ]),
            list('Name a type of copper cable or wiring from the guide', [
              A('UTP', 'unshielded twisted pair'), A('STP', 'shielded twisted pair'), A('Coaxial', 'coax'),
              A('Twinaxial', 'twinax'), A('Straight-through', 'straight through'), A('Crossover', 'cross over'),
              A('RG-6', 'rg6'), A('RG-59', 'rg59'), A('T568A'), A('T568B'),
            ]),
            list('Name a wire color pair in a twisted pair cable', [A('Orange'), A('Green'), A('Blue'), A('Brown')]),
            mcq('A network installer needs a twisted pair cable that is always shielded, runs 100 meters, and supports 10 Gbps. Which category should be used?',
              ['Cat 7', 'Cat 5e', 'Cat 6', 'Cat 8'], true, ['Cat 7', /^(cat|category)?7$/]),
            mcq('Which kind of cable connects two of the SAME device, like switch to switch?',
              ['Crossover', 'Straight-through', 'Coaxial', 'Twinaxial'], false, ['Crossover', /cross/]),
            mcq('Cat 8 is the fastest copper category in the guide. What is its catch?',
              ['It only runs about 30 meters', 'It only supports 1 Gbps', 'It cannot use RJ45', 'It is never shielded'], false, ['Only about 30 meters', /30|short|distance|meter|range|length/]),
          ]
        },
        {
          title: 'Fiber-Optic Cables', items: [
            list('Name a type of fiber or fiber technology', [
              A('Single-mode', 'single mode', 'smf', 'singlemode'), A('Multimode', 'multi-mode', 'multi mode', 'mmf'),
              A('WDM', 'wavelength division multiplexing'), A('CWDM', 'coarse wdm'), A('DWDM', 'dense wdm'),
            ]),
            mcq('A company must link two buildings about 10 km apart using fiber at 10 Gbps. Which standard fits this need?',
              ['10GBASE-LR', '10GBASE-SR', 'Cat 6A', '1000BASE-T'], true, ['10GBASE-LR', /^(10gbase)?lr$|^10gbaselr|longreach/]),
            mcq('About how much farther does single-mode fiber reach compared to multimode?',
              ['About 50 times farther', 'About 2 times farther', 'The same distance', 'Multimode goes farther'], false, ['50 times', /^50/]),
            mcq('Which technology sends multiple signals down ONE strand of fiber using different light wavelengths?',
              ['WDM', 'MPLS', 'NAT', 'GRE'], false, ['WDM', /wdm|wavelength/]),
          ]
        },
        {
          title: 'Connector Types', items: [
            list('Name a fiber-optic connector', [
              A('LC', 'local connector'), A('SC', 'subscriber connector'), A('ST', 'straight tip'), A('MPO', 'mt', 'mto', 'mt/mpo'),
            ]),
            list('Name a copper connector or a transceiver type', [
              A('RJ45'), A('RJ11'), A('F-type', 'f type', 'ftype', 'f connector'), A('SFP'), A('SFP+', 'sfpplus', 'sfp plus'),
              A('QSFP'), A('QSFP+', 'qsfpplus', 'qsfp plus'),
            ]),
            mcq('Which connector has 8 pins and is commonly used with twisted pair Ethernet cables?',
              ['RJ45', 'RJ11', 'F-type', 'LC'], true, ['RJ45', /rj45/]),
            mcq('An APC fiber connector\'s tip is cut at what angle?',
              ['8 degrees', '0 degrees', '45 degrees', '90 degrees'], false, ['8 degrees', /^8/]),
            mcq('Which fiber connector screws into its port?',
              ['ST (straight tip)', 'SC (subscriber connector)', 'LC (local connector)', 'RJ45'], false, ['ST', /^st$|straighttip/]),
          ]
        },
      ]
    },
    {
      id: 'u3', short: 'U3 IP & ROUTING', name: 'Unit 3 · IP Addressing & Routing', topics: [
        {
          title: 'IPv4 Addressing', items: [
            list('Name a private IPv4 range (the start is enough, like 10.)', [
              A('10.0.0.0', '10', /^10(\.|$)/), A('172.16.0.0 – 172.31.255.255', '172.16', /^172\.(1[6-9]|2\d|3[01])(\.|$)/),
              A('192.168.0.0', '192.168', /^192\.168(\.|$)/),
            ]),
            list('Name an IPv4 address class', [
              A('Class A', 'a'), A('Class B', 'b'), A('Class C', 'c'), A('Class D', 'd', 'multicast'), A('Class E', 'e', 'research'),
            ]),
            list('Name a default subnet mask', [A('255.0.0.0'), A('255.255.0.0'), A('255.255.255.0')]),
            mcq('How is an IPv4 address written?',
              ['32 bits as four octets in dotted decimal, each 0–255', '128 bits as eight groups of hexadecimal', '48 bits as 12 hexadecimal digits', '16 bits as two octets'], true, ['Dotted decimal, four octets', /dotted|^32bit|fouroctets|4octets|fournumbers|4numbers/]),
            mcq('Give a private IPv4 address, one that is not routed on the Internet backbone. (Any private address counts.)',
              ['172.20.14.5', '8.8.8.8', '172.32.1.1', '193.168.1.1'], true, ['172.20.14.5', /^10\.|^172\.(1[6-9]|2\d|3[01])\.|^192\.168\./]),
            mcq('Which address is the IPv4 loopback used to test a device\'s own network interface?',
              ['127.0.0.1', '169.254.0.1', '255.255.255.255', '0.0.0.0'], false, ['127.0.0.1', /^127\.|localhost|^loopback$/]),
            mcq('A MAC address is made of how many hexadecimal digits?',
              ['12', '8', '32', '6'], false, ['12', /^12/]),
            mcq('What first-octet range belongs to Class B?',
              ['128–191', '1–126', '192–223', '224–239'], false, ['128–191', /^128/]),
          ]
        },
        {
          title: 'Basic Routing', items: [
            mcq('What is the purpose of a default gateway?',
              ['It is the router hosts use to reach other networks or the Internet', 'It hands out IP addresses to hosts', 'It translates names into IP addresses', 'It stores MAC address mappings for a switch'], true, ['Lets hosts reach other networks', /othernetwork|anothernetwork|differentnetwork|internet|leave|outside|reachother|remote|router/]),
            mcq('A PC has the correct IP address and subnet mask and can ping devices on its own network, but it cannot reach any device on other networks. What is the most likely cause?',
              ['A missing or incorrect default gateway', 'A duplicate MAC address', 'A bad Ethernet cable', 'The DNS server is down'], true, ['Wrong default gateway', /gateway/]),
            mcq('Computer A (192.168.1.10) sends a packet to Computer B (172.16.5.20) on a different network. In the first step, what destination addresses does Computer A put on the packet?',
              ['Computer B\'s IP address and the router\'s MAC address', 'The router\'s IP address and Computer B\'s MAC address', 'Computer B\'s IP address and Computer B\'s MAC address', 'The broadcast IP and the broadcast MAC'], true, ['B’s IP + the router’s MAC', /b.{0,6}ip.*router.{0,4}mac|router.{0,4}mac.*b.{0,6}ip|ip(of|for)?(computer)?b.*mac(of|for)?(the)?router|mac(of|for)?(the)?router.*ip(of|for)?(computer)?b/]),
            mcq('When a router forwards a packet to the next hop, what changes?',
              ['The MAC addresses are replaced; the destination IP stays the same', 'The destination IP changes; the MACs stay the same', 'Both the IP and MAC addresses stay the same', 'The packet gets a new source IP every hop'], false, ['The MAC addresses', /^(the)?macs?(address|addresses)?(change|changes|getreplaced|arereplaced|replaced|getchanged)?$|^(change|replace)(the|s)?mac|newmac|(destination|dest)?ip(address)?(stays|remains|doesnt|doesnot|isunchanged|unchanged|isthesame|isnotchanged)/]),
          ]
        },
        {
          title: 'CIDR & VLSM Subnetting', items: [
            list('Name a place value in an 8-bit octet', [A('128'), A('64'), A('32'), A('16'), A('8'), A('4'), A('2'), A('1')]),
            list('Type a valid subnet mask octet value (255.255.255.___)', [
              A('0'), A('128'), A('192'), A('224'), A('240'), A('248'), A('252'), A('254'), A('255'),
            ]),
            list('Name a reason to subnet a network', [
              A('Reduce traffic & collisions', /traffic|collision|congest|broadcast/),
              A('Security / separate departments', /secur|department|separat|isolat/),
              A('Save address space', /address|wast|space/),
            ]),
            mcq('What is the dotted decimal subnet mask for a /27 network?',
              ['255.255.255.224', '255.255.255.192', '255.255.255.240', '255.255.255.128'], true, ['255.255.255.224', /224$/]),
            mcq('An admin must subnet 192.168.1.0 for IT (50 hosts), HR (20 hosts), and Finance (10 hosts) with as little wasted address space as possible. Which set of prefixes works best?',
              ['IT /26, HR /27, Finance /28', 'IT /25, HR /25, Finance /25', 'IT /24, HR /26, Finance /27', 'IT /27, HR /28, Finance /29'], true, ['/26, /27, /28', /26.*27.*28/]),
            mcq('Subnetting with /25 gives you what?',
              ['2 networks of 128 addresses', '4 networks of 64 addresses', '1 network of 256 addresses', '8 networks of 32 addresses'], false, ['2 networks of 128', /^(2|two).*128/]),
            mcq('What does VLSM let you do?',
              ['Give each subnet a different size mask', 'Use only default class masks', 'Translate private addresses to public', 'Combine VLANs on one port'], false, ['Different-size masks per subnet', /different|vary|variable|size/]),
          ]
        },
        {
          title: 'Assigning IP Addresses', items: [
            list('Name a step of DHCP (DORA)', [
              A('Discover'), A('Offer'), A('Request'), A('Acknowledgement', 'acknowledgment', 'ack', 'acknowledge'),
            ]),
            list('Name a way traffic can be delivered (…cast)', [A('Unicast'), A('Multicast'), A('Broadcast')]),
            list('Name an IPv6 addressing term from the guide', [
              A('SLAAC', 'stateless address autoconfiguration'), A('DHCPv6'), A('Router Advertisement', 'ra'),
              A('Global unicast', 'global unicast address', '2001'), A('Link-local', 'link local', 'fe80'), A('Loopback (::1)', '::1'),
            ]),
            mcq('What is the correct order of the four DHCP steps for assigning an IPv4 address?',
              ['Discover, Offer, Request, Acknowledgement', 'Request, Offer, Discover, Acknowledgement', 'Offer, Discover, Acknowledgement, Request', 'Discover, Request, Offer, Acknowledgement'], true, ['Discover, Offer, Request, Acknowledgement', /^dora$|discover.*offer.*request.*ack/]),
            mcq('A laptop at a LAN party cannot reach a DHCP server and shows the address 169.254.37.12. Which statement describes this situation?',
              ['It self-assigned an APIPA address and can only talk on the local LAN, not the Internet', 'It got a public address and can reach the Internet', 'It is using the loopback address', 'It received a static address from the router'], true, ['APIPA', /apipa|automaticprivate|selfassign/]),
            mcq('An IPv6 link-local address always starts with what?',
              ['FE80:', '2001:', '::1', '169.254'], false, ['FE80', /^fe80/]),
            mcq('Which IP type has NO broadcast?',
              ['IPv6', 'IPv4', 'Both have broadcast', 'Neither uses addresses'], false, ['IPv6', /^(ip)?v?6$|ipv6|version6/]),
          ]
        },
        {
          title: 'IP Protocols (ICMP, GRE, IPSec)', items: [
            list('Name a part of IPSec', [
              A('IKE', 'internet key exchange'), A('AH', 'authentication header'), A('ESP', 'encapsulating security payload'),
            ]),
            list('Name a protocol that works at the Network layer and uses no port', [A('ICMP'), A('GRE'), A('IPSec', 'ipsec')]),
            list('Name an ICMP message type', [
              A('Echo Request'), A('Echo Reply'), A('Destination Unreachable', 'unreachable'), A('Time Exceeded', 'ttl exceeded'), A('Redirect'),
            ]),
            mcq('A remote worker\'s VPN must encrypt packet contents so intercepted traffic cannot be read. Which IPSec component does this?',
              ['ESP (Encapsulating Security Payload)', 'AH (Authentication Header)', 'IKE (Internet Key Exchange)', 'GRE (Generic Routing Encapsulation)'], true, ['ESP', /^esp$|encapsulatingsecurity/]),
            mcq('IKE negotiates IPSec keys using which port?',
              ['500', '443', '22', '1433'], false, ['500', /^500/]),
            mcq('Which protocol wraps one type of traffic inside another to build a virtual tunnel?',
              ['GRE', 'ICMP', 'DHCP', 'SMTP'], false, ['GRE', /^gre$|genericrouting/]),
          ]
        },
        {
          title: 'Static vs. Dynamic Routing', items: [
            list('Name a dynamic routing protocol from the guide', [
              A('BGP', 'border gateway protocol'), A('EIGRP', 'enhanced interior gateway routing protocol'), A('OSPF', 'open shortest path first'),
            ]),
            list('Name a route source that has an administrative distance', [
              A('Directly connected (0)', 'directly connected', 'connected', 'direct'), A('Static (1)', 'static'),
              A('BGP (20)', 'bgp'), A('EIGRP (90)', 'eigrp'), A('OSPF (110)', 'ospf'),
            ]),
            mcq('Which statement best defines static routing?',
              ['An admin sets each route by hand, and routes don\'t change unless the admin changes them', 'Routers share information and automatically find the best path', 'Routes are learned from DHCP', 'The route with the highest AD is always used'], true, ['Admin sets routes by hand', /manual|hand|admin|configured|setbyhand/]),
            mcq('A small branch office has one link to headquarters and rarely changes, while the main campus has 200 routers that are constantly being added. Which routing choices fit best?',
              ['Static routing for the branch, dynamic routing for the campus', 'Dynamic routing for the branch, static routing for the campus', 'Static routing for both', 'No routing; use a default gateway only'], true, ['Static for the branch, dynamic for the campus', /static.*dynamic/]),
            mcq('A technician must check whether a router has a path to 10.1.1.0/24 and whether a default route exists. Which command shows this?',
              ['show ip route', 'show vlan', 'show mac-address-table', 'show power inline'], true, ['show ip route', /^(show|sh)?iproute$/]),
            mcq('A router learns routes to 10.10.20.0/24 from a static route (AD 1), EIGRP (AD 90), and OSPF (AD 110). Which route does it use, and what happens if the static route is removed?',
              ['It uses the static route; if removed, it switches to EIGRP', 'It uses OSPF; if removed, it switches to EIGRP', 'It uses EIGRP; if removed, it switches to static', 'It load-balances across all three'], true, ['Static, then EIGRP', /static.*eigrp/]),
            mcq('Which route wins: 10.0.0.0/16 or 10.0.5.0/24, for a packet going to 10.0.5.9?',
              ['10.0.5.0/24, because the longer prefix is more specific', '10.0.0.0/16, because it covers more addresses', 'Whichever was learned first', 'Neither; the packet is dropped'], false, ['10.0.5.0/24', /\/24|^10\.0\.5|longe|specific/]),
          ]
        },
      ]
    },
    {
      id: 'u4', short: 'U4 PROTOCOLS', name: 'Unit 4 · Protocols & Services', topics: [
        {
          title: 'OSI Layer 4 Protocols', items: [
            list('Name a Transport layer term from the guide', [
              A('Segment'), A('Flow control'), A('Checksum'), A('Acknowledgment', 'acknowledgement', 'ack'),
              A('Three-way handshake', 'three way handshake', '3 way handshake', '3-way handshake'), A('Port number', 'port'),
              A('Encapsulation'), A('Decapsulation'), A('Connection-oriented', 'connection oriented'), A('Connectionless'),
            ]),
            list('Name a Transport layer protocol', [A('TCP', 'transmission control protocol'), A('UDP', 'user datagram protocol')]),
            mcq('Which Transport layer protocol is connectionless and favors speed over guaranteed delivery?',
              ['UDP', 'TCP', 'ICMP', 'ARP'], true, ['UDP', /^udp$|userdatagram/]),
            mcq('A company is setting up a payroll file transfer where every byte must arrive in order, and a live video call where speed matters more than perfection. Which protocol choice is best?',
              ['TCP for the payroll transfer, UDP for the video call', 'UDP for the payroll transfer, TCP for the video call', 'UDP for both', 'TCP for both'], true, ['TCP for payroll, UDP for video', /^tcp.*udp/]),
            mcq('How does TCP start a connection?',
              ['A three-way handshake', 'A broadcast discover', 'An echo request', 'It doesn\'t; it just sends'], false, ['Three-way handshake', /handshake|^3way|^threeway|synack/]),
          ]
        },
        {
          title: 'Protocols & Ports', items: [
            list('Name a protocol from the ports list', [
              A('Telnet'), A('SSH', 'secure shell'), A('RDP', 'remote desktop protocol'), A('FTP'), A('SFTP', 'secure ftp'),
              A('TFTP', 'trivial ftp'), A('HTTP'), A('HTTPS'), A('SMTP'), A('SMTPS'), A('POP3', 'pop'), A('SQL'),
            ]),
            list('Name a port number from the guide', [
              A('20'), A('21'), A('22'), A('23'), A('25'), A('69'), A('80'), A('110'), A('443'), A('500'), A('587'), A('1433'), A('3389'),
            ]),
            mcq('Which port number does HTTPS use by default?',
              ['443', '80', '22', '8080'], true, ['443', /^443$/]),
            mcq('A firewall admin wants administrators to manage a Linux server remotely through an encrypted command line and wants to block the unencrypted option. Which rule set does this?',
              ['Allow port 22 (SSH), block port 23 (Telnet)', 'Allow port 23 (Telnet), block port 22 (SSH)', 'Allow port 3389 (RDP), block port 22 (SSH)', 'Allow port 80 (HTTP), block port 443 (HTTPS)'], true, ['Allow 22 (SSH), block 23 (Telnet)', /(22|ssh).*(23|telnet)|(block|deny|drop).*(23|telnet).*(allow|permit|open).*(22|ssh)|^ssh$|^22$/]),
            mcq('Remote Desktop Protocol (RDP) uses which port?',
              ['3389', '1433', '110', '25'], false, ['3389', /^3389$/]),
            mcq('Which protocol uses UDP for fast file transfers to network devices, on port 69?',
              ['TFTP', 'SFTP', 'FTP', 'SMTP'], false, ['TFTP', /^tftp$|trivial/]),
          ]
        },
        {
          title: 'Domain Name System (DNS)', items: [
            list('Name a DNS record type', [A('A'), A('AAAA'), A('CNAME'), A('MX'), A('NS'), A('PTR'), A('TXT')]),
            list('Name a top-level domain from the guide', [
              A('.com', 'com'), A('.net', 'net'), A('.edu', 'edu'), A('.gov', 'gov'), A('.org', 'org'), A('.mil', 'mil'), A('.int', 'int'),
            ]),
            list('Name a way to secure DNS', [A('DNSSEC'), A('DoH', 'dns over https'), A('DoT', 'dns over tls')]),
            mcq('A user types www.bank.com and lands on a look-alike site because a DNS server cached a fake IP address. Which attack is this, and which feature helps prevent it?',
              ['DNS spoofing (cache poisoning), prevented by DNSSEC', 'A DDoS attack, prevented by a firewall', 'Adversary-in-the-middle, prevented by DHCP', 'Phishing, prevented by a CNAME record'], true, ['DNS spoofing (cache poisoning), stopped by DNSSEC', /(spoof|poison).*dnssec|dnssec.*(spoof|poison)/]),
            mcq('Which DNS record type maps a hostname to an IPv6 address?',
              ['AAAA', 'A', 'MX', 'PTR'], true, ['AAAA', /^(quad)?aaaa$|^4a$|^quada$/]),
            mcq('Which DNS record does a reverse lookup (IP address to name)?',
              ['PTR', 'CNAME', 'NS', 'TXT'], false, ['PTR', /^ptr$|pointer/]),
            mcq('Which kind of DNS server gives answers from a saved (cached) copy?',
              ['Non-authoritative', 'Authoritative', 'Primary', 'Root'], false, ['Non-authoritative', /^(non|not)auth|^cach/]),
          ]
        },
      ]
    },
    {
      id: 'u5', short: 'U5 OPERATIONS', name: 'Unit 5 · Network Operations', topics: [
        {
          title: 'FHRP, VIP, VLANs & Subinterfaces', items: [
            list('Name a redundancy term from the FHRP lesson', [
              A('Redundancy'), A('Virtual IP', 'vip'), A('FHRP', 'first hop redundancy protocol'), A('Active router', 'active'), A('Standby router', 'standby'),
            ]),
            mcq('Router A is the Active router and Router B is the Standby router, and every PC uses the Virtual IP as its default gateway. Router A crashes. What happens next?',
              ['Router B takes over the Virtual IP, and the PCs keep using the same gateway address', 'Every PC must be reconfigured with Router B\'s address', 'The network goes down until Router A is fixed', 'The PCs switch to APIPA addresses'], true, ['Router B takes over the Virtual IP', /(routerb|^b|standby).*(take|become|own|active|virtual|vip)|takesover/]),
            mcq('Devices in two different VLANs need what to talk to each other?',
              ['A router (or subinterfaces)', 'A longer cable', 'A second switch', 'Nothing; VLANs share traffic'], false, ['A router', /router|routing|subinterface|layer3switch|l3switch|^3switch$/]),
            mcq('What lets ONE physical router port serve many VLANs (like Gig0/1.10, .20, .30)?',
              ['Subinterfaces', 'A crossover cable', 'APIPA', 'Band steering'], false, ['Subinterfaces', /subinterface|^subint/]),
          ]
        },
        {
          title: 'Network Troubleshooting', items: [
            list('Name a troubleshooting command', [
              A('ping'), A('traceroute', 'tracert'), A('nslookup'), A('dig'), A('netstat'), A('ipconfig'), A('ifconfig'), A('arp'), A('nmap'),
            ]),
            list('Name a Cisco "show" command from the guide', [
              A('show ip route', 'ip route'), A('show mac-address-table', 'mac-address-table', 'show mac address table', 'mac address table'),
              A('show interfaces', 'interfaces', 'show interface'), A('show running-config', 'running-config', 'show run', 'running config'),
              A('show arp', 'arp'), A('show vlan', 'vlan'), A('show power inline', 'power inline'),
              A('show ip dhcp binding', 'ip dhcp binding', 'dhcp binding'),
            ]),
            list('Name a common IP configuration problem', [
              A('Incorrect IP address', /^(incorrect|wrong|bad)ip/), A('Wrong subnet mask', /mask/),
              A('Duplicate IP address', /duplicate/), A('Address pool exhaustion', /pool|exhaust/),
              A('Wrong default gateway', /gateway/), A('Missing or conflicting route', /route/),
            ]),
            mcq('What is the default route that is used when no specific route matches?',
              ['0.0.0.0/0', '127.0.0.1/8', '255.255.255.255/32', '169.254.0.0/16'], false, ['0.0.0.0/0', /^0\.0\.0\.0(\/0)?$|^quad(zero|0)s?$/]),
            mcq('Which command shows the path packets take and the delay at each hop?',
              ['traceroute / tracert', 'netstat', 'arp', 'ipconfig'], false, ['traceroute / tracert', /^tracert$|^traceroute$/]),
          ]
        },
      ]
    },
    {
      id: 'u6', short: 'U6 WIRELESS', name: 'Unit 6 · Wireless', topics: [
        {
          title: 'Wireless Equipment & Standards', items: [
            list('Name a non-overlapping 2.4 GHz channel', [A('1', 'channel 1', 'ch1'), A('6', 'channel 6', 'ch6'), A('11', 'channel 11', 'ch11')]),
            list('Name a Wi-Fi security protocol', [A('WEP'), A('WPA'), A('WPA2'), A('WPA3')]),
            list('Name an 802.11 standard (or its Wi-Fi name)', [
              A('802.11a', 'a', '11a'), A('802.11b', 'b', '11b'), A('802.11g', 'g', '11g'),
              A('802.11n', 'n', '11n', 'wifi 4', 'wi-fi 4'), A('802.11ac', 'ac', '11ac', 'wifi 5', 'wi-fi 5'),
              A('802.11ax', 'ax', '11ax', 'wifi 6', 'wi-fi 6', 'wifi 6e', 'wi-fi 6e'), A('802.11be', 'be', '11be', 'wifi 7', 'wi-fi 7'),
            ]),
            list('Name a wireless frequency band', [A('2.4 GHz', '2.4', '2.4ghz'), A('5 GHz', '5', '5ghz'), A('6 GHz', '6', '6ghz')]),
            list('Name a wireless network mode or topology', [
              A('Infrastructure'), A('Mesh'), A('Point-to-point', 'point to point', 'p2p'), A('Ad hoc', 'adhoc', 'ibss'),
            ]),
            list('Name a wireless ID or login term', [
              A('SSID'), A('BSSID'), A('ESSID'), A('PSK', 'pre-shared key', 'preshared key'), A('802.1X', 'enterprise'),
              A('Captive portal', 'guest wifi', 'guest wi-fi'),
            ]),
            mcq('Three neighboring access points all use the 2.4 GHz band. Which channel assignment avoids overlapping interference?',
              ['Channels 1, 6, and 11', 'Channels 1, 2, and 3', 'Channels 3, 7, and 12', 'All three on channel 6'], true, ['1, 6, and 11', /^(ch|channel|channels)?1(and)?6(and)?11$/]),
            mcq('A school wants each staff member to sign in with an individual username and password, using the strongest security currently available. Which configuration fits?',
              ['WPA3-Enterprise (802.1X)', 'WPA3-Personal (PSK)', 'WPA2-Personal (PSK)', 'WEP with a shared key'], true, ['WPA3-Enterprise', /wpa3.*(ent|802\.?1x)|^802\.1x$/]),
            mcq('Which antenna focuses its signal in one direction, like a flashlight, to link buildings?',
              ['Directional', 'Omnidirectional', 'Mesh', 'Dipole bubble'], false, ['Directional', /^directional/]),
            mcq('Which band goes farther and through walls but is the most crowded?',
              ['2.4 GHz', '5 GHz', '6 GHz', '60 GHz'], false, ['2.4 GHz', /^2\.4/]),
          ]
        },
      ]
    },
  ];

  // ---------- answer checking ----------
  // People type answers in all sorts of ways ("the physical layer", "L1",
  // "port 443", "a mesh topology", "two networks of 128"), so a typed answer
  // is compared in several forms:
  //   1. squashed text (lowercase, no spaces or punctuation) against the
  //      answer's spellings and RegExps,
  //   2. the same after dropping filler ("the", "it's", "I think") and
  //      generic words ("layer", "port", "record", "cable"...),
  //   3. word stems, so plurals and -ing/-ed endings don't matter,
  //   4. one-letter typos in longer words,
  //   5. for test questions, how much the answer looks like the right choice
  //      and not like any wrong one.
  function norm(s) {
    return String(s).toLowerCase().replace(/[’‘`]/g, "'").replace(/&/g, 'and').replace(/wi-?fi/g, 'wifi')
      .replace(/[^a-z0-9.:/+]/g, '').replace(/^\.+|\.+$/g, '');
  }

  const FILLER = new Set(('the an is are was were be been being it its of for by with i im ive think answer answers maybe probably ' +
    'would will called use uses used using that thats this which they there um uh so just my guess pretty sure option choice ' +
    'what whats correct right go goes going from one\'s please hmm ok okay').split(' '));
  const GENERIC = new Set(('layer layers protocol protocols record records connector connectors cable cables cabling type types ' +
    'topology topologies network networks address addresses standard standards command commands port ports number numbers wire wires wiring pair').split(' '));
  const NEUTRAL = new Set('a and or to from on in at as then also both'.split(' '));
  const NEGATE = new Set('not no never dont doesnt cant cannot isnt wont without'.split(' '));
  const NUMS = { zero: '0', one: '1', two: '2', three: '3', four: '4', five: '5', six: '6', seven: '7', eight: '8', nine: '9', ten: '10',
    eleven: '11', twelve: '12', twenty: '20', thirty: '30', forty: '40', fifty: '50', hundred: '100' };

  function tokens(s) {
    return String(s).toLowerCase().replace(/[’‘'`]/g, '').replace(/&/g, ' and ').replace(/\+/g, 'plus').replace(/wi-?fi/g, 'wifi')
      .replace(/([a-z])\/([a-z])/g, '$1 $2').split(/[^a-z0-9.:/]+/)
      .map((t) => t.replace(/^[.:/]+|[.:/]+$/g, '')).filter(Boolean).map((t) => NUMS[t] || t);
  }
  function stem(w) {
    if (w.length === 4 && /[^su]s$/.test(w)) return w.slice(0, 3);   // macs -> mac
    if (w.length < 5 || !/^[a-z]+$/.test(w)) return w;
    const r = w.replace(/(ations?|ions?|ments?|ings?|ed|es|s|e)$/, '');
    return r.length >= 3 ? r : w;
  }
  // k1: without filler; k2: also without generic words. A leading "a" is an
  // article ("a mesh"), anywhere else it is a letter ("class a").
  function keys(s) {
    const t = tokens(s);
    let f = t.filter((w) => !FILLER.has(w)); if (!f.length) f = t;
    let g = f.filter((w) => !GENERIC.has(w)); if (!g.length) g = f;
    const dropA = (xs) => (xs.length > 1 && xs[0] === 'a' ? xs.slice(1) : xs);
    const k1 = dropA(f), k2 = dropA(g);
    return { k1: k1.join(''), k2: k2.join(''), s1: k1.map(stem).join(''), s2: k2.map(stem).join(''), words: k2.map(stem), t1: k1, t2: k2 };
  }

  function lev(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1),
        i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] ? d[i - 2][j - 2] + 1 : 9);   // swapped letters
    return d[a.length][b.length];
  }
  // Typos: one wrong or swapped letter in a 5+ letter word, two in a 10+
  // letter one. Never in numbers or short words ("class f" is not "class a").
  function nearWord(a, b) {
    if (a === b) return true;
    if (/\d/.test(a) || /\d/.test(b) || Math.min(a.length, b.length) < 5) return false;
    return lev(a, b) <= (Math.min(a.length, b.length) >= 10 ? 2 : 1);
  }
  function nearWords(xs, ys) {
    if (xs.length === ys.length) return xs.some((x, i) => x !== ys[i]) && xs.every((x, i) => nearWord(x, ys[i]));
    // "smartjak" vs "smart jack": compare the whole thing when spaces differ.
    const a = xs.join(''), b = ys.join('');
    return Math.min(a.length, b.length) >= 7 && nearWord(a, b);
  }

  const kcache = new Map();
  const keysOf = (al) => { let k = kcache.get(al); if (!k) { k = keys(al); kcache.set(al, k); } return k; };
  const forms = (text) => { const k = keys(text); return { n: norm(text), ...k }; };
  // Match against one spelling (string or RegExp). Level 0 = exact forms,
  // level 1 = word stems (plurals, -ing...), level 2 = small typos.
  function hits(al, f, level) {
    if (al instanceof RegExp) return level === 0 && (al.test(f.n) || al.test(f.k1) || al.test(f.k2));
    const k = keysOf(al);
    if (level === 0) return norm(al) === f.n || k.k1 === f.k1 || k.k2 === f.k2;
    if (level === 1) return k.s1 === f.s1 || k.s2 === f.s2;
    return nearWords(k.t2, f.t2) || nearWords(k.t1, f.t1);
  }

  // Returns the index of the answer the text matches, or -1.
  function matchAnswer(item, text) {
    const f = forms(text);
    if (!f.n) return -1;
    // Exact first, so "HTTPS" never becomes "HTTP" and "6" never becomes "6a".
    for (let level = 0; level < 3; level++)
      for (let i = 0; i < item.answers.length; i++) for (const al of item.answers[i].aliases) if (hits(al, f, level)) return i;
    return -1;
  }

  // Word sets for scoring a test answer against its four choices.
  function mcqInfo(item) {
    if (item.__info) return item.__info;
    const sets = item.options.map((o) => new Set(keys(o).words.filter((w) => !NEUTRAL.has(w))));
    const right = new Set([...sets[item.a], ...(typeof item.accept[0] === 'string' ? keys(item.accept[0]).words : [])].filter((w) => !NEUTRAL.has(w)));
    const wrongSets = sets.filter((_, i) => i !== item.a);
    const wrongAll = new Set(wrongSets.flatMap((x) => [...x]));
    const same = (a, b) => a.size === b.size && [...a].every((w) => b.has(w));
    // If a wrong choice has exactly the same words in a different order
    // (TCP then UDP vs UDP then TCP), word scoring can't tell them apart.
    const usable = !wrongSets.some((w) => same(w, sets[item.a]));
    const distinct = new Set([...right].filter((w) => !wrongAll.has(w)));
    const wrongOnly = new Set([...wrongAll].filter((w) => !right.has(w)));
    return (item.__info = { usable, right, distinct, wrongOnly });
  }

  // True if the typed text is an accepted answer to a test (mcq) question.
  function matchMcq(item, text) {
    const f = forms(text);
    if (!f.n) return false;
    const accepts = item.accept.concat([item.options[item.a]]);
    const wrong = item.options.filter((_, i) => i !== item.a);
    // Level by level, the right answer first; typing one of the wrong
    // choices (or something very close to one) is never accepted.
    for (let level = 0; level < 3; level++) {
      if (accepts.some((al) => hits(al, f, level))) return true;
      if (wrong.some((o) => hits(o, f, level))) return false;
    }
    // Otherwise: does it use words only the right choice has, and none that
    // only a wrong choice has?
    const info = mcqInfo(item);
    if (!info.usable) return false;
    const words = f.words.filter((w) => !NEUTRAL.has(w));
    if (!words.length) return false;
    if (words.some((w) => NEGATE.has(w) && !info.right.has(w))) return false;
    if (words.some((w) => info.wrongOnly.has(w))) return false;
    if (!words.some((w) => info.distinct.has(w))) return false;
    const inRight = words.filter((w) => info.right.has(w) || GENERIC.has(w)).length;
    return inRight / words.length >= 0.5;
  }

  window.CP_QUESTIONS = { UNITS, matchAnswer, matchMcq, norm, keys };
})();
